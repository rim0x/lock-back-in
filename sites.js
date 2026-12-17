// Plain functions for working with site names. No Chrome features in here,
// which makes this file easy to test.

// Turns what someone typed ("https://www.Netflix.com/browse") into a site name
// ("netflix.com"). Returns null if it isn't a valid site.
export function parseSite(input) {
  const text = input.trim();
  const address = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  if (!URL.canParse(address)) return null;

  const site = new URL(address).hostname.replace(/^www\./, "");
  const looksLikeSite = /^([a-z0-9-]+\.)+[a-z][a-z0-9-]+$/.test(site);
  return looksLikeSite ? site : null;
}

// Returns the entry in the list that a web address belongs to, or undefined.
// "https://m.youtube.com/watch" belongs to "youtube.com".
export function findSite(address, sites) {
  if (!URL.canParse(address)) return undefined;
  const { hostname } = new URL(address);
  return sites.find((site) => hostname === site || hostname.endsWith(`.${site}`));
}
