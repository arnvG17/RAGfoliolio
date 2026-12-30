import { useEffect, useRef, useCallback, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { jumpToScene, useSectionProgress } from "./useSectionProgress";

import Noise from "./Noise";
import RaceTrackStack from "./RaceTrackStack";
import "./CinematicHero.css";

gsap.registerPlugin(ScrollTrigger);

const socials = [
  ["LinkedIn", "https://www.linkedin.com/in/arnav-gawandi-2ba6b1324/"],
  ["GitHub", "https://github.com/arnvG17"],
  ["LeetCode", "https://leetcode.com/u/ArnV17/"],
  ["Email", "mailto:arnavog@gmail.com"],
];

function Opening() {
  return <div className="opening-layout">
      <div className="headline">
        <div className="micro"><i /> Arnav Gawandi &nbsp; / &nbsp; Web designer & developer</div>
        <h1>From wireframe<br/><em>to</em> <strong>Pixel-Perfect</strong><br/><em>websites.</em></h1>
        <div className="hero-actions">
          <a href="#projects">View projects <ArrowUpRight size={19}/></a>
          <button onClick={() => jumpToScene(.245)}>About me <ArrowDown size={17}/></button>
        </div>
      </div>
      <div className="social-strip">
        {socials.map(([name,url])=><a className="micro" href={url} target="_blank" rel="noreferrer" key={url}>{name} <ArrowUpRight size={14}/></a>)}
      </div>
    </div>
}

function Statement({id, title, copy}: {id:string; title:string; copy:string}) {
  const ref = useRef<HTMLElement>(null);
  const paragraph = useRef<HTMLParagraphElement>(null);
  const words = useRef<HTMLElement[]>([]);
  useEffect(() => { words.current = Array.from(paragraph.current!.querySelectorAll("span")); }, []);
  useSectionProgress(ref, id === "about" ? .145 : .825, id === "about" ? .245 : .905, (p, reduced) => {
    const read = reduced ? 1 : Math.min(1, .1 + p * 1.12);
    paragraph.current!.style.transform = `perspective(950px) translateZ(${(read-1)*115}px)`;
    words.current.forEach((word,i) => {
      const opacity = String(.26 + .74 * Math.min(1, Math.max(0, read * words.current.length - i)));
      if (word.style.opacity !== opacity) word.style.opacity = opacity;
    });
  });
  return <section id={id} ref={ref} className="statement">
    <div>
      <h2>✦ {title}</h2>
      <p ref={paragraph}>{copy.split("|").map((part,j)=>
        part.trim().split(" ").map((word,i)=><span className={j%2 ? "key-word" : ""} key={j+"-"+i}>{word} </span>)
      )}</p>
    </div>
  </section>
}

// ─── Frame config ───
const FRAME_COUNT_1 = 160;
const FRAME_COUNT_2 = 126;
const TOTAL_FRAMES = FRAME_COUNT_1 + FRAME_COUNT_2;

const FRAME_VERT_END = 127; // Frame 128 (0-indexed) of Sequence 1
const FRAME_PATH_1 = "/new-sequence/ezgif-frame-";
const FRAME_PATH_2 = "/sequence2/ezgif-frame-";
const FRAME_EXT = ".jpg";

const CRITICAL_BATCH = 20;
const BG_BATCH = 10;
const BG_DELAY = 25;

const getFrameSrc = (i: number) => {
  if (i < FRAME_COUNT_1) {
    return `${FRAME_PATH_1}${String(i + 1).padStart(3, "0")}${FRAME_EXT}`;
  } else {
    const seq2Idx = i - FRAME_COUNT_1 + 1;
    return `${FRAME_PATH_2}${String(seq2Idx).padStart(3, "0")}${FRAME_EXT}`;
  }
};

// =================== CinematicHero ===================
const CinematicHero = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>(new Array(TOTAL_FRAMES));
  const loadedRef = useRef<boolean[]>(new Array(TOTAL_FRAMES).fill(false));
  const currentFrameRef = useRef(0);
  const targetFrameRef = useRef(0);
  const lastDrawnRef = useRef(-1);
  const rafRef = useRef<number | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const drawFrame = useCallback((idx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (lastDrawnRef.current === idx) return;
    if (!loadedRef.current[idx]) return;

    const img = imagesRef.current[idx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    lastDrawnRef.current = idx;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const isMobile = window.innerWidth <= 900;
    const baseScale = isMobile ? 0.8 : 0.85;

    const scale = Math.min(cw / iw, ch / ih) * baseScale;
    const sw = iw * scale;
    const sh = ih * scale;
    const sx = (cw - sw) / 2;
    const sy = (ch - sh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.filter = 'none';
    ctx.drawImage(img, sx, sy, sw, sh);
  }, []);

  const animate = useCallback(() => {
    const cur = currentFrameRef.current;
    const tgt = targetFrameRef.current;
    const diff = Math.abs(tgt - cur);
    const speed = diff > 5 ? 0.25 : 0.15;

    currentFrameRef.current = lerp(cur, tgt, speed);
    const frame = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(currentFrameRef.current)));
    drawFrame(frame);
    rafRef.current = requestAnimationFrame(animate);
  }, [drawFrame]);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    lastDrawnRef.current = -1;
    drawFrame(Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(currentFrameRef.current))));
  }, [drawFrame]);

  useEffect(() => {
    let aborted = false;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    const loadImg = (i: number): Promise<void> =>
      new Promise((resolve) => {
        if (loadedRef.current[i]) { resolve(); return; }
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          loadedRef.current[i] = true;
          setProgress((p) => p + 1);
          resolve();
        };
        img.onerror = () => {
          const r = new Image();
          r.onload = () => { imagesRef.current[i] = r; loadedRef.current[i] = true; setProgress((p) => p + 1); resolve(); };
          r.onerror = () => { loadedRef.current[i] = true; setProgress((p) => p + 1); resolve(); };
          r.src = getFrameSrc(i);
        };
        img.src = getFrameSrc(i);
        imagesRef.current[i] = img;
      });

    const run = async () => {
      const critical1 = Array.from({ length: Math.min(CRITICAL_BATCH, FRAME_COUNT_1) }, (_, i) => i);
      await Promise.all(critical1.map(loadImg));
      if (aborted) return;
      setReady(true);

      // Preserve the animation timeline. Only change the download order when
      // a phone scrolls past images that haven't arrived yet.
      const pending = Array.from({ length: TOTAL_FRAMES - CRITICAL_BATCH }, (_, i) => i + CRITICAL_BATCH);
      const phone = matchMedia("(max-width: 900px), (pointer: coarse) and (max-height: 500px)");
      while (pending.length && !aborted) {
        const target = Math.round(targetFrameRef.current);
        const next = phone.matches ? pending.findIndex(index => index >= target) : 0;
        const batch = pending.splice(Math.max(0, next), BG_BATCH);
        await Promise.all(batch.map(loadImg));
        if (aborted) return;
        await new Promise<void>((r) => { const id = setTimeout(r, BG_DELAY); timeouts.push(id); });
      }
    };

    run();
    return () => { aborted = true; timeouts.forEach(clearTimeout); };
  }, []);

  useEffect(() => {
    if (!ready) return;

    resizeCanvas();
    drawFrame(0);
    window.addEventListener("resize", resizeCanvas);
    rafRef.current = requestAnimationFrame(animate);

    // Desktop Scroll Progress Milestones
    const STACK_START = 0.25;          // Hero to About text scroll completes
    const STACK_DRIVE_START = 0.35;    // Tech stack slides into view
    const STACK_DRIVE_END = 0.65;      // Roller coaster loop completed
    const STACK_BACK_END = 0.75;       // Tech stack slides back out to the right
    const EXPERTISE_SCROLL_END = 0.90; // About to Expertise text scroll completes
    const STACK_END = 1.0;             // Next section fully active

    // Keep the same scene when a phone rotation changes the pinned distance.
    const landscape = matchMedia("(orientation: landscape)");
    let wasLandscape = landscape.matches;
    let scene = 0;
    const trigger = ScrollTrigger.create({
      onRefresh: (self) => {
        if (wasLandscape === landscape.matches) return;
        wasLandscape = landscape.matches;
        if (scene > 0 && scene < 1) {
          self.scroll(self.start + scene * (self.end - self.start));
          self.update();
        }
      },
      trigger: sectionRef.current,
      start: "top top",
      end: "+=800%",
      pin: true,
      scrub: 1.2,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      fastScrollEnd: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (wasLandscape === landscape.matches) scene = p;
        const mainPanel = sectionRef.current?.querySelector<HTMLElement>(".cinematic-h-panel-main");
        if (mainPanel && p <= EXPERTISE_SCROLL_END) {
          mainPanel.style.opacity = "1";
          const content = document.getElementById("further-content");
          if (content) content.style.transform = "none";
        }

        // Broadcast scroll progress to RaceTrackStack on desktop to prevent dual ScrollTrigger conflicts
        window.dispatchEvent(new CustomEvent("stack-scroll", { detail: { progress: p } }));

        // --- Scroll Phase Control ---
        if (p <= STACK_START) {
          // Phase 1: Vertical scroll of left text panels (Hero -> About, translate 0 to -100vh)
          const scrollProgress = Math.min(1, p / STACK_START);
          targetFrameRef.current = scrollProgress * (FRAME_VERT_END * 0.7);

          const leftScroll = document.getElementById("cinematic-left-scroll");
          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${Math.min(1, p / .145) * window.innerHeight}px, 0)`;
            leftScroll.style.opacity = "1";
          }

          const hz = document.getElementById("cinematic-horizontal");
          if (hz) {
            hz.style.transform = `translate3d(0, 0, 0)`;
            hz.style.opacity = "1";
          }

          const canvasContainer = document.querySelector(".cinematic-right") as HTMLElement;
          if (canvasContainer) canvasContainer.style.opacity = "1";

          const further = document.getElementById("further-content");
          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }

        }
        else if (p <= STACK_DRIVE_START) {
          // Phase 2: Horizontal Slide In (Reveal Tech Stack to the Left)
          const iP = (p - STACK_START) / (STACK_DRIVE_START - STACK_START);
          targetFrameRef.current = (FRAME_VERT_END * 0.7) + iP * 40;

          const leftScroll = document.getElementById("cinematic-left-scroll");
          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${window.innerHeight}px, 0)`;
            leftScroll.style.opacity = String(1 - iP);
          }

          const hz = document.getElementById("cinematic-horizontal");
          if (hz) {
            hz.style.opacity = "1";
            hz.style.transform = `translate3d(-${iP * 100}vw, 0, 0)`;
          }

          const canvasContainer = document.querySelector(".cinematic-right") as HTMLElement;
          if (canvasContainer) {
            canvasContainer.style.opacity = String(1 - iP);
          }

          const further = document.getElementById("further-content");
          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }

        }
        else if (p <= STACK_DRIVE_END) {
          // Phase 3: Pinned Tech Stack & Coaster Loop
          targetFrameRef.current = (FRAME_VERT_END * 0.7) + 40;

          const leftScroll = document.getElementById("cinematic-left-scroll");
          if (leftScroll) {
            leftScroll.style.opacity = "0";
          }

          const hz = document.getElementById("cinematic-horizontal");
          if (hz) {
            hz.style.opacity = "1";
            hz.style.transform = `translate3d(-100vw, 0, 0)`;
          }

          const canvasContainer = document.querySelector(".cinematic-right") as HTMLElement;
          if (canvasContainer) {
            canvasContainer.style.opacity = "0";
          }

          const further = document.getElementById("further-content");
          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }

        }
        else if (p <= STACK_BACK_END) {
          // Phase 4: Horizontal Slide Back to the Right (Return to main split screen / About section)
          const iP = (p - STACK_DRIVE_END) / (STACK_BACK_END - STACK_DRIVE_END);
          targetFrameRef.current = (FRAME_VERT_END * 0.7) + 40;

          const leftScroll = document.getElementById("cinematic-left-scroll");
          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${window.innerHeight}px, 0)`;
            leftScroll.style.opacity = String(iP);
          }

          const hz = document.getElementById("cinematic-horizontal");
          if (hz) {
            hz.style.opacity = "1";
            hz.style.transform = `translate3d(-${(1 - iP) * 100}vw, 0, 0)`;
          }

          const canvasContainer = document.querySelector(".cinematic-right") as HTMLElement;
          if (canvasContainer) {
            canvasContainer.style.opacity = String(iP);
          }

          const further = document.getElementById("further-content");
          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }

        }
        else if (p <= EXPERTISE_SCROLL_END) {
          // Phase 5: Scroll vertically from About to Expertise (translate -100vh to -200vh)
          const scrollProgress = (p - STACK_BACK_END) / (EXPERTISE_SCROLL_END - STACK_BACK_END);
          targetFrameRef.current = (FRAME_VERT_END * 0.7) + 40 + scrollProgress * 60;

          const leftScroll = document.getElementById("cinematic-left-scroll");
          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${window.innerHeight * (1 + Math.min(1, (p - STACK_BACK_END) / .075))}px, 0)`;
            leftScroll.style.opacity = "1";
          }

          const hz = document.getElementById("cinematic-horizontal");
          if (hz) {
            hz.style.transform = `translate3d(0, 0, 0)`;
            hz.style.opacity = "1";
          }

          const canvasContainer = document.querySelector(".cinematic-right") as HTMLElement;
          if (canvasContainer) canvasContainer.style.opacity = "1";

          const further = document.getElementById("further-content");
          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }


        }
        else {
          // Phase 6: Final Exit (Projects section rises, split screen fades out)
          const iP = (p - EXPERTISE_SCROLL_END) / (STACK_END - EXPERTISE_SCROLL_END);
          const startFrame = (FRAME_VERT_END * 0.7) + 40 + 60;
          targetFrameRef.current = startFrame + iP * (TOTAL_FRAMES - 1 - startFrame);

          const hz = document.getElementById("cinematic-horizontal");
          if (hz) {
            hz.style.transform = `translate3d(0, 0, 0)`;
            hz.style.opacity = String(1 - iP);
          }

          const further = document.getElementById("further-content");
          if (further) {
            further.style.opacity = "1";
            further.style.pointerEvents = "auto";
            further.style.transform = `translateY(${100 - (iP * 100)}vh)`;
          }

          const leftScroll = document.getElementById("cinematic-left-scroll");
          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${window.innerHeight * 2}px, 0)`;
            leftScroll.style.opacity = String(1 - iP);
          }

          const heroMain = document.querySelector(".cinematic-h-panel-main") as HTMLElement;
          if (heroMain) {
            heroMain.style.opacity = String(1 - iP);
          }

        }
      },
      onLeave: () => {
        const hero = sectionRef.current;
        if (hero) {
          hero.style.visibility = "hidden";
          hero.style.pointerEvents = "none";
        }
        const further = document.getElementById("further-content");
        if (further) {
          further.style.position = "relative";
          further.style.top = "auto";
          further.style.left = "auto";
          further.style.transform = "none";
          further.style.opacity = "1";
          further.style.pointerEvents = "auto";
        }

        const hz = document.getElementById("cinematic-horizontal");
        if (hz) hz.style.transform = "none";
      },
      onEnterBack: () => {
        const hero = sectionRef.current;
        if (hero) {
          hero.style.visibility = "visible";
          hero.style.pointerEvents = "auto";
        }
      }
    });

    triggerRef.current = trigger;
    window.dispatchEvent(new Event("cinematic-ready"));

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      trigger.kill();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [ready, resizeCanvas, animate, drawFrame]);

  const pct = Math.round((progress / TOTAL_FRAMES) * 100);

  return (
    <section ref={sectionRef} className="cinematic-section" id="home">
      <div id="cinematic-horizontal" className="cinematic-horizontal">

        {/* ═══ Panel 1: Original cinematic split-screen ═══ */}
        <div className="cinematic-h-panel cinematic-h-panel-main">
          <div className="mobile-grain"><Noise /></div>

          {/* ─── LEFT: Seamlessly scrolling text container ─── */}
          <div className="cinematic-left">
            <div id="cinematic-left-scroll" className="cinematic-left-scroll">

              <Opening/>
              <Statement id="about" title="personal introduction" copy="I’m |Arnav Gawandi,| a web designer and developer working with |Web3 and AI.| I start with how people move through a site, then shape the typography, motion and code around |what they need to do.|"/>
              <Statement id="expertise" title="technical skills" copy="I build |AI agents| that turn scattered data into useful workflows. I use |semantic search| and retrieval-augmented generation to ground answers in your documents, then connect those tools to |full-stack applications.|"/>
            </div>
          </div>

          {/* ─── RIGHT: Pinned frame animation canvas ─── */}
          <div className="cinematic-right">
            <div className="cinematic-canvas-wrapper">
              <canvas ref={canvasRef} className="cinematic-canvas" />

              {/* Loading overlay */}
              {!ready && (
                <div className="cinematic-loader">
                  <div className="cinematic-loader-inner">
                    <div className="cinematic-spinner" />
                    <div className="cinematic-loader-bar">
                      <div className="cinematic-loader-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="cinematic-loader-text">{pct}%</span>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* ═══ Panel 2: Stack — revealed via horizontal scroll ═══ */}
        <div className="cinematic-h-panel cinematic-h-panel-stack">
          <RaceTrackStack />
        </div>

      </div>
    </section>
  );
};

export default CinematicHero;
