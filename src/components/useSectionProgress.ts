import { useEffect, useRef, type RefObject } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function jumpToScene(progress: number) {
  const timeline = ScrollTrigger.getById("cinematic");
  if (!timeline) {
    window.addEventListener("cinematic-ready", () => jumpToScene(progress), { once: true });
    return;
  }
  window.scrollTo({
    top: timeline.start + progress * (timeline.end - timeline.start),
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
  });
}

// The text and circuit share the existing F1 timeline.
export function useSectionProgress(ref: RefObject<HTMLElement>, start:number, end:number, paint: (progress:number, reduced:boolean) => void) {
  const callback = useRef(paint);
  callback.current = paint;
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let last = -1;
    function update(event?: Event) {
      const p = (event as CustomEvent)?.detail?.progress ??
        ScrollTrigger.getById("cinematic")?.progress ?? 0;
      const progress = Math.min(1, Math.max(0, (p-start)/(end-start)));
      if (last === progress || !ref.current) return;
      last = progress;
      callback.current(progress, reduced.matches);
    }
    function repaint() { callback.current(last, reduced.matches); }
    window.addEventListener("stack-scroll", update);
    reduced.addEventListener("change", repaint);
    update();
    return () => {
      window.removeEventListener("stack-scroll", update);
      reduced.removeEventListener("change", repaint);
    }
  }, [ref,start,end]);
}
