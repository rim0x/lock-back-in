import { unblockSites, endAllow } from "./blocker.js";

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "focus-end") {
    await unblockSites();
    await chrome.storage.local.remove("endTime");
    await chrome.action.setBadgeText({ text: "Done" });
  } else if (alarm.name.startsWith("allow-end:")) {
    await endAllow(Number(alarm.name.split(":")[1]));
  }
});
