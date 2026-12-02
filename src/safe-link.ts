// Feed item links are untrusted remote text. Nunjucks autoescape stops quote
// breakout, but a javascript: or data: href still runs when a reader clicks it.

const SCHEME = /^([a-z][a-z0-9+.-]*):/i;

export function safeLink(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  const compact = trimmed.replace(/[\u0000-\u001F\u007F\s]+/g, "");
  const match = SCHEME.exec(compact);
  if (!match) return trimmed;

  const scheme = match[1].toLowerCase();
  if (scheme === "http" || scheme === "https") return trimmed;
  return "";
}
