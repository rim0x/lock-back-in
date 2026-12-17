import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createFakeChrome } from "./fake-chrome.js";
import { endSession, isFocusing, restoreSession, startSession } from "../session.js";
import { load } from "../storage.js";

const MINUTE = 60 * 1000;

function setup(saved) {
  const { chrome, state } = createFakeChrome(saved);
  globalThis.chrome = chrome;
  return state;
}

test("isFocusing is true only while there is time left", () => {
  assert.equal(isFocusing(null), false);
  assert.equal(isFocusing(Date.now() - MINUTE), false);
  assert.equal(isFocusing(Date.now() + MINUTE), true);
});

test("starting a session blocks the chosen sites for the chosen time", async () => {
  const state = setup({ sites: ["netflix.com"], focusMinutes: 50 });
  const before = Date.now();
  await startSession();

  assert.ok(state.saved.endTime >= before + 50 * MINUTE);
  assert.equal(state.alarms["focus-end"].when, state.saved.endTime);
  assert.deepEqual(state.rules[0].condition.requestDomains, ["netflix.com"]);
  assert.equal(state.badge, "ON");
});

test("ending a session removes every rule and alarm", async () => {
  const state = setup();
  await startSession();
  await endSession("Done");

  assert.equal(state.saved.endTime, null);
  assert.deepEqual(state.rules, []);
  assert.deepEqual(state.alarms, {});
  assert.equal(state.badge, "Done");
});

test("a session that is still running is restored after a restart", async () => {
  const state = setup({ endTime: Date.now() + 10 * MINUTE });
  await restoreSession();

  assert.equal(state.rules.length, 1);
  assert.equal(state.badge, "ON");
});

test("a session that ran out while Chrome was closed is ended", async () => {
  const state = setup({ endTime: Date.now() - MINUTE });
  await restoreSession();

  assert.equal(state.saved.endTime, null);
  assert.deepEqual(state.rules, []);
});

test("the extension has permission to block every default site", async () => {
  setup();
  const { sites } = await load();
  const manifest = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url)));
  assert.deepEqual(manifest.host_permissions, sites.map((site) => `*://*.${site}/*`));
});
