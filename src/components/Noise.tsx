import { useEffect, useRef } from "react";

// Generate the original grayscale pixel field once. CSS shifts the sample
// instead of reallocating a 4 MB ImageData buffer on every grain update.
export default function Noise({
  patternAlpha = 55,
}: {
  patternAlpha?: number;
}) {
  const grain = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = grain.current?.getContext("2d");
    if (!ctx) return;
    const image = ctx.createImageData(1024, 1024);
    for (let i = 0; i < image.data.length; i += 4) {
      const gray = Math.random() * 255;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = gray;
      image.data[i + 3] = patternAlpha;
    }
    ctx.putImageData(image, 0, 0);
  }, [patternAlpha]);
  return (
    <div className="pixel-grain" aria-hidden="true">
      <canvas ref={grain} width="1024" height="1024" />
    </div>
  );
}
