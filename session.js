// Starts, stops and restores focus sessions.
import { load, save } from "./storage.js";
import { blockSites, unblockSites } from "./blocker.js";

export function isFocusing(endTime) {
  return endTime !== null && endTime > Date.now();
}

async function activate(endTime) {
  await chrome.alarms.create("focus-end", { when: endTime });
  await blockSites();
  await chrome.action.setBadgeText({ text: "ON" });
}

export async function startSession() {
  const { focusMinutes } = await load();
  const endTime = Date.now() + focusMinutes * 60 * 1000;
  await save({ endTime });
  await activate(endTime);
}

export async function endSession(badge) {
  await save({ endTime: null });
  await chrome.alarms.clearAll();
  await unblockSites();
  await chrome.action.setBadgeText({ text: badge });
}

// Chrome forgets the blocking rules when it restarts, so put them back.
export async function restoreSession() {
  const { endTime } = await load();
  if (isFocusing(endTime)) {
    await activate(endTime);
  } else if (endTime !== null) {
    await endSession("Done");
  }
}
