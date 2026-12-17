import { load } from "./storage.js";
import { isFocusing, startSession, endSession } from "./session.js";

const statusText = document.getElementById("status");
const statsText = document.getElementById("stats");
const startButton = document.getElementById("start");
const stopButton = document.getElementById("stop");

async function render() {
  const { endTime, focusMinutes, turnedBack } = await load();
  const focusing = isFocusing(endTime);
  startButton.hidden = focusing;
  stopButton.hidden = !focusing;
  startButton.textContent = `Lock in for ${focusMinutes} minutes`;
  statsText.textContent = `Times you locked back in: ${turnedBack}`;

  if (!focusing) {
    statusText.textContent = "Not locked in";
    return;
  }
  const totalSeconds = Math.ceil((endTime - Date.now()) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  statusText.textContent = `${minutes}:${seconds} left`;
}

startButton.addEventListener("click", async () => {
  await startSession();
  await render();
});

stopButton.addEventListener("click", async () => {
  await endSession("");
  await render();
});

document.getElementById("settings").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

async function init() {
  // Opening the popup clears the "Done" badge.
  const { endTime } = await load();
  if (!isFocusing(endTime)) await chrome.action.setBadgeText({ text: "" });
  await render();
  setInterval(render, 1000);
}

init();
