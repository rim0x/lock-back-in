// Shared blocking logic, used by the popup, the background file and the blocked page.

// If you change this list, update "host_permissions" in manifest.json too.
export const SITES = [
  "youtube.com",
  "instagram.com",
  "tiktok.com",
  "reddit.com",
  "x.com",
];

const BLOCK_RULE_ID = 1;
const FIRST_ALLOW_RULE_ID = 2;
const ALLOW_MINUTES = 5;

// Sends every visit to a distracting site to blocked.html.
// "\\0" is the original address, so the blocked page knows where you were going.
export async function blockSites() {
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [BLOCK_RULE_ID],
    addRules: [
      {
        id: BLOCK_RULE_ID,
        priority: 1,
        action: {
          type: "redirect",
          redirect: {
            regexSubstitution: chrome.runtime.getURL("blocked.html") + "#\\0",
          },
        },
        condition: {
          regexFilter: "^https?://.*",
          requestDomains: SITES,
          resourceTypes: ["main_frame"],
        },
      },
    ],
  });
}

export async function unblockSites() {
  const rules = await chrome.declarativeNetRequest.getSessionRules();
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: rules.map((rule) => rule.id),
  });
}

// Returns the entry in SITES that a web address belongs to, or undefined.
export function findSite(address) {
  if (!URL.canParse(address)) return undefined;
  const { hostname } = new URL(address);
  return SITES.find((site) => hostname === site || hostname.endsWith("." + site));
}

// Lets one site through for a few minutes. Priority 2 beats the block rule.
export async function allowSite(site) {
  const id = FIRST_ALLOW_RULE_ID + SITES.indexOf(site);
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [id],
    addRules: [
      {
        id,
        priority: 2,
        action: { type: "allow" },
        condition: { requestDomains: [site], resourceTypes: ["main_frame"] },
      },
    ],
  });
  await chrome.alarms.create(`allow-end:${id}`, { delayInMinutes: ALLOW_MINUTES });
}

export async function endAllow(id) {
  await chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [id] });
}
