// Rebuild the replay assets after PowerPoint exports each state.
const sharp = require("sharp"),
  fs = require("fs"),
  path = require("path");
const root = path.resolve(__dirname, "../public/blogs/consciousness/replay");
const read = (k) => sharp(path.join(process.argv[2], k + ".png")).removeAlpha();
async function encode(s) {
  for (
    let j = s.effects.some((e) => e.step === 0) ? -1 : 0;
    j <= s.steps;
    j++
  ) {
    const k = s.n + "-" + j;
    await read(k)
      .webp({ lossless: true, effort: 2 })
      .toFile(path.join(root, k + ".webp"));
    const group = s.effects.filter((e) => e.step === j && e.fx !== 1);
    if (!group.length || s.n === 4) continue;
    const [old, now] = await Promise.all(
      [j - 1, j].map((step) =>
        read(s.n + "-" + step)
          .raw()
          .toBuffer(),
      ),
    );
    // Isolate the pixels that move, keeping unchanged lettering and artwork still.
    for (const exit of [false, true]) {
      let items = group.filter((e) => (e.kind === "exit") === exit);
      if (!items.length) continue;
      const buf = Buffer.alloc(1080 * 1920 * 4),
        src = exit ? old : now;
      for (const e of items) {
        const [l, t, w, h] = s.items.find((o) => o.id === e.id).rect;
        for (
          let y = Math.max(0, Math.floor(t * 1920) - 14);
          y < Math.min(1920, (t + h) * 1920 + 14);
          y++
        ) {
          for (
            let x = Math.max(0, Math.floor(l * 1080) - 14);
            x < Math.min(1080, (l + w) * 1080 + 14);
            x++
          ) {
            let p = y * 1080 + x,
              i = 3 * p,
              b = 4 * p;
            if (
              old[i] === now[i] &&
              old[i + 1] === now[i + 1] &&
              old[i + 2] === now[i + 2]
            )
              continue;
            buf[b] = src[i];
            buf[b + 1] = src[i + 1];
            buf[b + 2] = src[i + 2];
            buf[b + 3] = 255;
          }
        }
      }
      await sharp(buf, { raw: { width: 1080, height: 1920, channels: 4 } })
        .webp({ lossless: true })
        .toFile(path.join(root, k + "-move.webp"));
    }
  }
}
const queue = require("./slides.json").slice();
Promise.all(
  [1, 2, 3].map(async () => {
    while (queue.length) await encode(queue.shift());
  }),
).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
