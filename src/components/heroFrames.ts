export const HERO_FRAME_COUNT = 286;
export const HERO_POSTER = "/hero-frames/0.webp";

const MAX_IN_FLIGHT = 3;
const MAX_CACHED = 16;

export function createHeroFrames(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 900px)");
  const cache = new Map<number, HTMLImageElement>();
  const pending = new Map<number, HTMLImageElement>();
  const failed = new Set<number>();
  let target = 0;
  let direction = 1;
  let painted = 0;
  let raf = 0;
  let active = true;
  let width = 0;
  let height = 0;
  let scale = 0;

  function paint() {
    raf = 0;
    if (!ctx || !active || !width || !height) return;
    if (target === 0 || reducedMotion.matches) {
      canvas.removeAttribute("data-painted");
      painted = 0;
      return;
    }

    // Keep showing the closest available frame while the exact frame loads.
    let closest = painted;
    for (const index of cache.keys()) {
      if (Math.abs(index - target) < Math.abs(closest - target)) closest = index;
    }
    const image = cache.get(closest);
    if (!image || closest === painted) return;

    const ratio = Math.min(width / image.naturalWidth, height / image.naturalHeight) * scale;
    const imageWidth = image.naturalWidth * ratio;
    const imageHeight = image.naturalHeight * ratio;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
    painted = closest;
    canvas.setAttribute("data-painted", "");

    // Retain recently shown frames so reversing direction stays responsive.
    cache.delete(closest);
    cache.set(closest, image);
  }

  function schedulePaint() {
    if (!raf) raf = requestAnimationFrame(paint);
  }

  function loadNearby() {
    if (!active || reducedMotion.matches || target === 0) return;

    for (const offset of [0, 1, 2, 3, 4, -1]) {
      if (pending.size >= MAX_IN_FLIGHT) break;
      const index = target + offset * direction;
      if (index <= 0 || index >= HERO_FRAME_COUNT ||
          cache.has(index) || pending.has(index) || failed.has(index)) continue;

      const image = new Image();
      pending.set(index, image);
      image.decoding = "async";
      image.src = `/hero-frames/${index}.webp`;
      image.decode().then(() => {
        if (!pending.delete(index)) return;
        cache.set(index, image);
        if (cache.size > MAX_CACHED) {
          for (const oldIndex of cache.keys()) {
            if (oldIndex === painted) continue;
            cache.delete(oldIndex);
            break;
          }
        }
        if (active) schedulePaint();
        loadNearby();
      }, () => {
        if (!pending.delete(index)) return;
        failed.add(index);
        loadNearby();
      });
    }
  }

  const observer = new ResizeObserver(([entry]) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const nextWidth = Math.round(entry.contentRect.width * dpr);
    const nextHeight = Math.round(entry.contentRect.height * dpr);
    const nextScale = mobile.matches ? 0.8 : 0.85;
    if (nextWidth === width && nextHeight === height && nextScale === scale) return;
    width = canvas.width = nextWidth;
    height = canvas.height = nextHeight;
    scale = nextScale;
    painted = 0;
    canvas.removeAttribute("data-painted");
    if (active && target) schedulePaint();
  });
  observer.observe(canvas);

  function updatePreference() {
    if (active) schedulePaint();
    loadNearby();
  }
  reducedMotion.addEventListener("change", updatePreference);

  return {
    seek(frame: number | null) {
      active = frame !== null;
      if (frame === null) return;
      const index = Math.round(frame);
      if (index !== target) direction = index > target ? 1 : -1;
      target = index;
      schedulePaint();
      loadNearby();
    },
    destroy() {
      active = false;
      observer.disconnect();
      reducedMotion.removeEventListener("change", updatePreference);
      cancelAnimationFrame(raf);
      for (const image of pending.values()) image.removeAttribute("src");
      pending.clear();
      cache.clear();
      canvas.removeAttribute("data-painted");
    },
  };
}
