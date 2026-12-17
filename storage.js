// Everything the extension remembers, with the value used until it is changed.
const DEFAULTS = {
  sites: ["youtube.com", "instagram.com", "tiktok.com", "reddit.com", "x.com"],
  focusMinutes: 25,
  waitSeconds: 10,
  turnedBack: 0,
  endTime: null,
};

export function load() {
  return chrome.storage.local.get(DEFAULTS);
}

export function save(changes) {
  return chrome.storage.local.set(changes);
}
