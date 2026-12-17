const FOCUS_MINUTES = 25;

const statusText = document.getElementById("status");
const startButton = document.getElementById("start");
const stopButton = document.getElementById("stop");
let endTime = null;

function render() {
  const msLeft = (endTime ?? 0) - Date.now();
  const focusing = msLeft > 0;
  startButton.hidden = focusing;
  stopButton.hidden = !focusing;

  if (!focusing) {
    statusText.textContent = "Not focusing";
    return;
  }
  const totalSeconds = Math.ceil(msLeft / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  statusText.textContent = `${minutes}:${seconds} left`;
}

startButton.addEventListener("click", async () => {
  endTime = Date.now() + FOCUS_MINUTES * 60 * 1000;
  await chrome.storage.local.set({ endTime });
  await chrome.alarms.create("focus-end", { when: endTime });
  await chrome.action.setBadgeText({ text: "ON" });
  render();
});

stopButton.addEventListener("click", async () => {
  endTime = null;
  await chrome.storage.local.remove("endTime");
  await chrome.alarms.clear("focus-end");
  await chrome.action.setBadgeText({ text: "" });
  render();
});

async function init() {
  const saved = await chrome.storage.local.get("endTime");
  endTime = saved.endTime ?? null;
  if (!endTime) await chrome.action.setBadgeText({ text: "" });
  render();
  setInterval(render, 1000);
}

init();