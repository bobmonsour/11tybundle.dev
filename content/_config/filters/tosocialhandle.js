// Convert a bare social handle to a profile URL; URLs pass through unchanged
// Mastodon: "@johnwargo@mastodon.social" → "https://mastodon.social/@johnwargo"
// Bluesky:  "@brennanbrown.ca" → "https://bsky.app/profile/brennanbrown.ca"
export const toSocialUrl = (value, platform) => {
  const link = (value ?? "").trim();
  if (platform === "mastodon") {
    const [, user, host] = link.match(/^@([^@/\s]+)@([^@/\s]+)$/) ?? [];
    if (user) return `https://${host}/@${user}`;
  } else if (platform === "bluesky") {
    const [, handle] = link.match(/^@([^@/\s]+)$/) ?? [];
    if (handle) return `https://bsky.app/profile/${handle}`;
  }
  return link;
};

// Convert a social media profile URL to a handle
// Mastodon: "https://mastodon.social/@johnwargo" → "@johnwargo@mastodon.social"
// Bluesky:  "https://bsky.app/profile/brennanbrown.ca" → "@brennanbrown.ca"
// Also accepts a value that is already a bare handle
export const toSocialHandle = (value, platform) => {
  const url = toSocialUrl(value, platform);
  if (url === "") return "";
  try {
    if (platform === "mastodon") {
      const parsed = new URL(url);
      const username = parsed.pathname.split("@").pop();
      return `@${username}@${parsed.hostname}`;
    } else if (platform === "bluesky") {
      const handle = url.split("/profile/").pop();
      return `@${handle}`;
    }
  } catch {
    return "";
  }
  return "";
};
