import fs from "node:fs";
import assert from "node:assert/strict";
import { chapters, terms } from "./library.mjs";
const read = (name) =>
  fs.readFileSync(
    new URL("../public/blogs/consciousness/" + name, import.meta.url),
    "utf8",
  );
const data = JSON.parse(read("search.json"));
const cues = JSON.parse(read("cues.json"));
const slides = JSON.parse(
  fs.readFileSync(new URL("slides.json", import.meta.url)),
);
const pages = Object.fromEntries(chapters.map((c) => [c.url, read(c.url)]));
const asset = (name) =>
  fs.statSync(new URL("../public/blogs/consciousness/" + name, import.meta.url))
    .size > 0;
const ids = new Map();
for (const [page, text] of Object.entries(pages)) {
  const anchors = [...text.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(anchors.length, new Set(anchors).size, page + " duplicate IDs");
  ids.set(page, new Set(anchors));
  assert.ok(read("sitemap.xml").includes(page));
  for (const [, s] of text.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (s.startsWith("https:") || s.startsWith("/") || s.startsWith("#"))
      continue;
    assert.ok(asset(s.split("#")[0]), s);
  }
}
for (const r of data) {
  const [page, id] = r.url.split("#");
  assert.ok(ids.get(page)?.has(id), r.url);
}
let total = 0,
  frames = 0,
  words = 0;
for (const d of slides) {
  const page = chapters.findLast((c) => c.first <= d.n).url;
  assert.ok(ids.get(page).has("s" + d.n));
  for (const item of d.items.filter((o) => o.text)) {
    words++;
    const indexed = data.find((r) => r.id === `original-${d.n}-${item.id}`);
    assert.equal(indexed?.body, item.text.replace(/\s+/g, " ").trim());
  }
  const events = cues[d.n - 1].effects;
  assert.equal(events.length, d.effects.length);
  for (let i = 0; i < events.length; i++) {
    total++;
    const { rect, words, ...rest } = events[i];
    assert.deepEqual(rest, d.effects[i]);
    assert.equal(rect.length, 4);
    if (d.n !== 4 && rest.fx !== 1)
      assert.ok(asset(`replay/${d.n}-${rest.step}-move.webp`));
  }
  for (let i = events.some((e) => e.step === 0) ? -1 : 0; i <= d.steps; i++) {
    assert.ok(asset(`replay/${d.n}-${i}.webp`));
    frames++;
  }
}
assert.equal(total, 331);
assert.equal(frames, 253);
assert.equal(slides.length, 63);
console.log({
  chapters: chapters.length,
  slides: slides.length,
  sourceTextObjects: words,
  effects: total,
  frames,
  terms: terms.length,
  searchEntries: data.length,
});
