import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import nunjucks from "nunjucks";
import { safeLink } from "../src/safe-link.ts";

const base = "https://example.com/rss.xml";

const template = readFileSync(
  new URL("../config/template.html", import.meta.url),
  "utf8"
);
const env = nunjucks.configure({ autoescape: true });
env.addFilter("formatDate", (dateString) => {
  const date = new Date(Number.parseInt(dateString, 10));
  return Number.isNaN(date.getTime()) ? dateString : date.toLocaleDateString();
});

function page(link) {
  return env.renderString(template, {
    data: {
      News: [
        {
          title: "Feed",
          feed: "https://example.com/rss.xml",
          items: [{ timestamp: "1", title: "Hello", link }]
        }
      ]
    },
    errors: [],
    info: {
      version: "2.0.2",
      funding: { url: "https://github.com/sponsors/georgemandis" }
    }
  });
}

test("autoescape still writes a javascript href through", () => {
  const html = page("javascript:alert(document.domain)");
  assert.match(html, /href="javascript:alert\(document\.domain\)"/);
});

test("safeLink drops scriptable and odd schemes before render", () => {
  for (const bad of [
    "javascript:alert(document.domain)",
    "JavaScript:alert(1)",
    "java\nscript:alert(1)",
    " java\tscript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)"
  ]) {
    assert.equal(safeLink(bad, base), "", bad);
    assert.doesNotMatch(page(safeLink(bad, base)), /href="(?:javascript|data|vbscript):/i);
  }
});

test("safeLink keeps ordinary http(s) and resolves relative links", () => {
  assert.equal(safeLink("https://example.com/a", base), "https://example.com/a");
  assert.equal(safeLink("HTTP://example.com/a", base), "http://example.com/a");
  assert.equal(safeLink("/posts/1", base), "https://example.com/posts/1");
  assert.match(page(safeLink("https://example.com/a", base)), /href="https:\/\/example.com\/a"/);
});
