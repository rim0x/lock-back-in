// Tells Chrome which sites to block, and which to let through for a while.
import { load } from "./storage.js";

const BLOCK_RULE_ID = 1;
const FIRST_ALLOW_RULE_ID = 2;
const ALLOW_MINUTES = 5;

// Sends every visit to a distracting site to blocked.html.
// "\\0" is the original address, so the blocked page knows where you were going.
export async function blockSites() {
  const { sites } = await load();
  if (sites.length === 0) return;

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
          requestDomains: sites,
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

// Lets one site through for a few minutes. Priority 2 beats the block rule.
export async function allowSite(site) {
  const { sites } = await load();
  const id = FIRST_ALLOW_RULE_ID + sites.indexOf(site);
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
