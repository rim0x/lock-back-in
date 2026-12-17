import { endAllow } from "./blocker.js";
import { endSession, restoreSession } from "./session.js";

chrome.runtime.onStartup.addListener(restoreSession);
chrome.runtime.onInstalled.addListener(restoreSession);

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "focus-end") {
    await endSession("Done");
  } else if (alarm.name.startsWith("allow-end:")) {
    await endAllow(Number(alarm.name.split(":")[1]));
  }
});
