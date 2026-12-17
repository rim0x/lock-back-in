chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== "focus-end") return;
  await chrome.storage.local.remove("endTime");
  await chrome.action.setBadgeText({ text: "Done" });
});