import { allowSite, findSite } from "./blocker.js";

const WAIT_SECONDS = 10;

const backButton = document.getElementById("back");
const continueButton = document.getElementById("continue");

// The original address is everything after the first "#".
const address = location.href.slice(location.href.indexOf("#") + 1);
const site = findSite(address);

let secondsLeft = WAIT_SECONDS;

function render() {
  continueButton.disabled = secondsLeft > 0;
  continueButton.textContent =
    secondsLeft > 0 ? `Continue in ${secondsLeft}` : "Continue for 5 minutes";
}

backButton.addEventListener("click", async () => {
  const { turnedBack } = await chrome.storage.local.get({ turnedBack: 0 });
  await chrome.storage.local.set({ turnedBack: turnedBack + 1 });
  await chrome.tabs.update({ url: "chrome://newtab" });
});

continueButton.addEventListener("click", async () => {
  await allowSite(site);
  location.replace(address);
});

if (site) {
  document.getElementById("site").textContent = site;
  render();
  const timer = setInterval(() => {
    secondsLeft -= 1;
    render();
    if (secondsLeft === 0) clearInterval(timer);
  }, 1000);
} else {
  // Opened directly, without a blocked site behind it.
  continueButton.hidden = true;
}
