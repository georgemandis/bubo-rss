// Feed item links are untrusted remote text. The URL parser drops scriptable
// schemes. Relative links resolve against the feed URL.

export function safeLink(value: unknown, base: string): string {
  if (typeof value !== "string" || !value.trim()) return "";
  let url: URL;
  try {
    url = new URL(value, base);
  } catch {
    return "";
  }
  return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
}
