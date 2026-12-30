import { useEffect, useRef } from "react";

export default function DitherTrail({
  trailColor = "#D0FBB6",
  dotSize = 4,
  fadeDuration = 600,
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const dots: { x: number; y: number; time: number }[] = [];
    function resize() {
      canvas!.width = innerWidth;
      canvas!.height = innerHeight;
      dots.length = 0;
    }
    resize();
    function draw(now: number) {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      while (dots.length && now - dots[0].time > fadeDuration) dots.shift();
      ctx!.fillStyle = trailColor;
      for (const dot of dots) {
        ctx!.globalAlpha = Math.max(
          0,
          Math.min(1, 1 - (now - dot.time) / fadeDuration),
        );
        ctx!.fillRect(dot.x, dot.y, dotSize, dotSize);
      }
      frame = dots.length ? requestAnimationFrame(draw) : 0;
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || reduced.matches) return;
      const x = Math.floor(event.clientX / dotSize) * dotSize;
      const y = Math.floor(event.clientY / dotSize) * dotSize;
      const previous = dots[dots.length - 1];
      if (previous?.x === x && previous.y === y) return;
      dots.push({ x, y, time: performance.now() });
      if (!frame) frame = requestAnimationFrame(draw);
    }
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, [trailColor, dotSize, fadeDuration]);
  return <canvas className="dither-trail" ref={ref} aria-hidden="true" />;
}
