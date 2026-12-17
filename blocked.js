import { allowSite } from "./blocker.js";
import { findSite } from "./sites.js";
import { load, save } from "./storage.js";

const backButton = document.getElementById("back");
const continueButton = document.getElementById("continue");

// The original address is everything after the first "#".
const address = location.href.slice(location.href.indexOf("#") + 1);

backButton.addEventListener("click", async () => {
  const { turnedBack } = await load();
  await save({ turnedBack: turnedBack + 1 });
  await chrome.tabs.update({ url: "chrome://newtab" });
});

async function init() {
  const { sites, waitSeconds } = await load();
  const site = findSite(address, sites);
  if (!site) return; // Opened directly, without a blocked site behind it.

  document.getElementById("site").textContent = site;
  continueButton.hidden = false;
  continueButton.addEventListener("click", async () => {
    await allowSite(site);
    location.replace(address);
  });

  let secondsLeft = waitSeconds;
  function render() {
    continueButton.disabled = secondsLeft > 0;
    continueButton.textContent =
      secondsLeft > 0 ? `Continue in ${secondsLeft}` : "Continue for 5 minutes";
  }

  render();
  const timer = setInterval(() => {
    secondsLeft -= 1;
    render();
    if (secondsLeft === 0) clearInterval(timer);
  }, 1000);
}

init();
