import { test } from "node:test";
import assert from "node:assert/strict";
import { getSocialIcons } from "../content/_config/filters/getauthoricons.js";
import {
  toSocialHandle,
  toSocialUrl,
} from "../content/_config/filters/tosocialhandle.js";

test("toSocialUrl turns bare handles into profile URLs", () => {
  assert.equal(
    toSocialUrl("@cogley.jp", "bluesky"),
    "https://bsky.app/profile/cogley.jp",
  );
  assert.equal(
    toSocialUrl("@cass@social.lol", "mastodon"),
    "https://social.lol/@cass",
  );
});

test("toSocialUrl leaves URLs and other platforms unchanged", () => {
  const url = "https://bsky.app/profile/brennanbrown.ca";
  assert.equal(toSocialUrl(url, "bluesky"), url);
  assert.equal(
    toSocialUrl("https://mastodon.social/@johnwargo", "mastodon"),
    "https://mastodon.social/@johnwargo",
  );
  assert.equal(toSocialUrl("@someone", "github"), "@someone");
  assert.equal(toSocialUrl("", "bluesky"), "");
  assert.equal(toSocialUrl(undefined, "mastodon"), "");
});

test("toSocialHandle accepts both URLs and bare handles", () => {
  for (const value of ["@cogley.jp", "https://bsky.app/profile/cogley.jp"]) {
    assert.equal(toSocialHandle(value, "bluesky"), "@cogley.jp");
  }
  for (const value of ["@cass@social.lol", "https://social.lol/@cass"]) {
    assert.equal(toSocialHandle(value, "mastodon"), "@cass@social.lol");
  }
  assert.equal(toSocialHandle("", "bluesky"), "");
});

test("getSocialIcons links bare handles to profile URLs", () => {
  const html = getSocialIcons({
    socialLinks: { bluesky: "@cogley.jp", mastodon: "@rick@social.lol" },
  });
  assert.match(html, /href="https:\/\/bsky\.app\/profile\/cogley\.jp"/);
  assert.match(html, /href="https:\/\/social\.lol\/@rick"/);
  assert.doesNotMatch(html, /href="@/);
});
