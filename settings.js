import { load, save } from "./storage.js";
import { isFocusing } from "./session.js";
import { findSite, parseSite } from "./sites.js";

const controls = document.getElementById("controls");
const lockedText = document.getElementById("locked");
const focusSelect = document.getElementById("focus-minutes");
const waitSelect = document.getElementById("wait-seconds");
const siteInput = document.getElementById("new-site");
const message = document.getElementById("message");
const siteList = document.getElementById("sites");

function siteRow(site, sites) {
  const row = document.createElement("li");
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${site}`);
  removeButton.addEventListener("click", async () => {
    await save({ sites: sites.filter((other) => other !== site) });
    message.textContent = `Removed ${site}.`;
  });
  row.append(site, removeButton);
  return row;
}

async function render() {
  const { sites, focusMinutes, waitSeconds, endTime } = await load();
  const locked = isFocusing(endTime);
  controls.disabled = locked;
  lockedText.hidden = !locked;
  focusSelect.value = focusMinutes;
  waitSelect.value = waitSeconds;
  siteList.replaceChildren(...sites.map((site) => siteRow(site, sites)));
}

async function addSite(input) {
  const site = parseSite(input);
  if (!site) return "That doesn't look like a site. Try something like netflix.com.";

  // Chrome asks the user to approve each new site.
  const allowed = await chrome.permissions.request({ origins: [`*://*.${site}/*`] });
  if (!allowed) return `Chrome needs your permission to block ${site}.`;

  const { sites } = await load();
  if (findSite(`https://${site}`, sites)) return `${site} is already blocked.`;

  await save({ sites: [...sites, site] });
  siteInput.value = "";
  return `Added ${site}.`;
}

document.getElementById("add-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = await addSite(siteInput.value);
});

focusSelect.addEventListener("change", () => save({ focusMinutes: Number(focusSelect.value) }));
waitSelect.addEventListener("change", () => save({ waitSeconds: Number(waitSelect.value) }));

// Redraw whenever anything saved changes, including a session starting or ending.
chrome.storage.onChanged.addListener(render);
render();
