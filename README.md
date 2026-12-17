# Focus Guard
[![Tests](https://github.com/rim0x/focus-guard/actions/workflows/tests.yml/badge.svg)](https://github.com/rim0x/focus-guard/actions/workflows/tests.yml)

A Chrome extension that makes you pause before opening a distracting site.

![The pause page shown when opening YouTube](IMAGES/blocked-page.png)

## Features
- Focus timer that keeps running when the popup is closed
- Pause page with a wait before you can continue
- Counts how many times you turned back
- Choose your own sites, session length and waiting time
- Settings lock during a session, and blocking survives a browser restart

## Privacy
Chrome applies the blocking rules itself, so the extension never reads your browsing history.

## Try it
1. Download or clone this repo.
2. Open `chrome://extensions` and turn on Developer mode.
3. Click **Load unpacked** and choose the `focus-guard` folder.

## Tests
Run `npm test` (needs Node.js 22 or newer). GitHub also runs the tests on every push.

**Status:** in development
