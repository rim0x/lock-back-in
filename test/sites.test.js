import { test } from "node:test";
import assert from "node:assert/strict";
import { findSite, parseSite } from "../sites.js";

test("parseSite keeps only the site name", () => {
  assert.equal(parseSite("netflix.com"), "netflix.com");
  assert.equal(parseSite("  https://www.Netflix.com/browse?x=1 "), "netflix.com");
  assert.equal(parseSite("http://news.bbc.co.uk"), "news.bbc.co.uk");
});

test("parseSite rejects things that aren't sites", () => {
  for (const input of ["", "hello", "localhost", "1.2.3.4", "two words.com"]) {
    assert.equal(parseSite(input), null, `"${input}" should be rejected`);
  }
});

test("findSite matches a site and its subdomains", () => {
  const sites = ["youtube.com", "x.com"];
  assert.equal(findSite("https://youtube.com/", sites), "youtube.com");
  assert.equal(findSite("https://m.youtube.com/watch?v=1", sites), "youtube.com");
});

test("findSite doesn't confuse similar names", () => {
  // "netflix.com" ends with "x.com", but it is a different site.
  assert.equal(findSite("https://www.netflix.com/", ["x.com"]), undefined);
  assert.equal(findSite("https://example.com/?next=x.com", ["x.com"]), undefined);
  assert.equal(findSite("not an address", ["x.com"]), undefined);
});
