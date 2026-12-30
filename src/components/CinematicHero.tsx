import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { jumpToScene, useSectionProgress } from "./useSectionProgress";

import Noise from "./Noise";
import { createHeroFrames, HERO_FRAME_COUNT, HERO_POSTER } from "./heroFrames";
import "./CinematicHero.css";

gsap.registerPlugin(ScrollTrigger);
const RaceTrackStack = lazy(() => import("./RaceTrackStack"));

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

// The point in the original sequence where the vertical scene ends.
const FRAME_VERT_END = 127;

const CinematicHero = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showStack, setShowStack] = useState(false);

  useEffect(() => {
    const hero = sectionRef.current!;
    const frames = createHeroFrames(canvasRef.current!);
    const mainPanel = hero.querySelector<HTMLElement>(".cinematic-h-panel-main");
    const leftScroll = document.getElementById("cinematic-left-scroll");
    const hz = document.getElementById("cinematic-horizontal");
    const canvasContainer = hero.querySelector<HTMLElement>(".cinematic-right");
    const further = document.getElementById("further-content");
    let viewportHeight = window.innerHeight;
    let stackRequested = false;

    // Desktop Scroll Progress Milestones
    const STACK_START = 0.25;          // Hero to About text scroll completes
    const STACK_DRIVE_START = 0.35;    // Tech stack slides into view
    const STACK_DRIVE_END = 0.65;      // Roller coaster loop completed
    const STACK_BACK_END = 0.75;       // Tech stack slides back out to the right
    const EXPERTISE_SCROLL_END = 0.90; // About to Expertise text scroll completes

    // Keep the same scene when a phone rotation changes the pinned distance.
    const landscape = matchMedia("(orientation: landscape)");
    let wasLandscape = landscape.matches;
    let scene = 0;
    const trigger = ScrollTrigger.create({
      id: "cinematic",
      onRefresh: (self) => {
        viewportHeight = window.innerHeight;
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
        if (!stackRequested && p >= 0.12 && p < 1) {
          stackRequested = true;
          setShowStack(true);
        }
        let frame: number | null = null;
        if (wasLandscape === landscape.matches) scene = p;
        if (mainPanel && p <= EXPERTISE_SCROLL_END) {
          mainPanel.style.opacity = "1";
          if (further) further.style.transform = "none";
        }

        // Broadcast scroll progress to RaceTrackStack on desktop to prevent dual ScrollTrigger conflicts
        window.dispatchEvent(new CustomEvent("stack-scroll", { detail: { progress: p } }));

        // --- Scroll Phase Control ---
        if (p <= STACK_START) {
          // Phase 1: Vertical scroll of left text panels (Hero -> About, translate 0 to -100vh)
          const scrollProgress = Math.min(1, p / STACK_START);
          frame = scrollProgress * (FRAME_VERT_END * 0.7);

          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${Math.min(1, p / .145) * viewportHeight}px, 0)`;
            leftScroll.style.opacity = "1";
          }

          if (hz) {
            hz.style.transform = `translate3d(0, 0, 0)`;
            hz.style.opacity = "1";
          }

          if (canvasContainer) canvasContainer.style.opacity = "1";

          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }

        }
        else if (p <= STACK_DRIVE_START) {
          // Phase 2: Horizontal Slide In (Reveal Tech Stack to the Left)
          const iP = (p - STACK_START) / (STACK_DRIVE_START - STACK_START);
          frame = (FRAME_VERT_END * 0.7) + iP * 40;

          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${viewportHeight}px, 0)`;
            leftScroll.style.opacity = String(1 - iP);
          }

          if (hz) {
            hz.style.opacity = "1";
            hz.style.transform = `translate3d(-${iP * 100}vw, 0, 0)`;
          }

          if (canvasContainer) {
            canvasContainer.style.opacity = String(1 - iP);
          }

          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }

        }
        else if (p <= STACK_DRIVE_END) {
          // Phase 3: Pinned Tech Stack & Coaster Loop
          frame = (FRAME_VERT_END * 0.7) + 40;

          if (leftScroll) {
            leftScroll.style.opacity = "0";
          }

          if (hz) {
            hz.style.opacity = "1";
            hz.style.transform = `translate3d(-100vw, 0, 0)`;
          }

          if (canvasContainer) {
            canvasContainer.style.opacity = "0";
          }

          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }

        }
        else if (p <= STACK_BACK_END) {
          // Phase 4: Horizontal Slide Back to the Right (Return to main split screen / About section)
          const iP = (p - STACK_DRIVE_END) / (STACK_BACK_END - STACK_DRIVE_END);
          frame = (FRAME_VERT_END * 0.7) + 40;

          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${viewportHeight}px, 0)`;
            leftScroll.style.opacity = String(iP);
          }

          if (hz) {
            hz.style.opacity = "1";
            hz.style.transform = `translate3d(-${(1 - iP) * 100}vw, 0, 0)`;
          }

          if (canvasContainer) {
            canvasContainer.style.opacity = String(iP);
          }

          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }

        }
        else if (p <= EXPERTISE_SCROLL_END) {
          // Phase 5: Scroll vertically from About to Expertise (translate -100vh to -200vh)
          const scrollProgress = (p - STACK_BACK_END) / (EXPERTISE_SCROLL_END - STACK_BACK_END);
          frame = (FRAME_VERT_END * 0.7) + 40 + scrollProgress * 60;

          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${viewportHeight * (1 + Math.min(1, (p - STACK_BACK_END) / .075))}px, 0)`;
            leftScroll.style.opacity = "1";
          }

          if (hz) {
            hz.style.transform = `translate3d(0, 0, 0)`;
            hz.style.opacity = "1";
          }

          if (canvasContainer) canvasContainer.style.opacity = "1";

          if (further) {
            further.style.opacity = "0";
            further.style.pointerEvents = "none";
          }


        }
        else {
          // Phase 6: Final Exit (Projects section rises, split screen fades out)
          const iP = (p - EXPERTISE_SCROLL_END) / (1 - EXPERTISE_SCROLL_END);
          const startFrame = (FRAME_VERT_END * 0.7) + 40 + 60;
          frame = startFrame + iP * (HERO_FRAME_COUNT - 1 - startFrame);

          if (hz) {
            hz.style.transform = `translate3d(0, 0, 0)`;
            hz.style.opacity = String(1 - iP);
          }

          if (further) {
            further.style.opacity = "1";
            further.style.pointerEvents = "auto";
            further.style.transform = `translateY(${100 - (iP * 100)}vh)`;
          }

          if (leftScroll) {
            leftScroll.style.transform = `translate3d(0, -${viewportHeight * 2}px, 0)`;
            leftScroll.style.opacity = String(1 - iP);
          }

          if (mainPanel) {
            mainPanel.style.opacity = String(1 - iP);
          }

        }
        frames.seek(p === 1 ? null : frame);
      },
      onLeave: () => {
        frames.seek(null);
        if (hero) {
          hero.style.visibility = "hidden";
          hero.style.pointerEvents = "none";
        }
        if (further) {
          further.style.position = "relative";
          further.style.top = "auto";
          further.style.left = "auto";
          further.style.transform = "none";
          further.style.opacity = "1";
          further.style.pointerEvents = "auto";
        }

        if (hz) hz.style.transform = "none";
      },
      onEnterBack: () => {
        if (hero) {
          hero.style.visibility = "visible";
          hero.style.pointerEvents = "auto";
        }
      }
    });

    window.dispatchEvent(new Event("cinematic-ready"));

    return () => {
      trigger.kill();
      frames.destroy();
    };
  }, []);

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
              <canvas ref={canvasRef} className="cinematic-canvas" aria-hidden="true" />
              <picture className="cinematic-poster">
                <source media="(max-width: 600px)" srcSet="/hero-frames/poster-mobile.webp" />
                <img src={HERO_POSTER} width={720} height={1280} fetchPriority="high" alt="" />
              </picture>
            </div>
          </div>

        </div>

        {/* ═══ Panel 2: Stack — revealed via horizontal scroll ═══ */}
        <div id="stack" className="cinematic-h-panel cinematic-h-panel-stack">
          {showStack && (
            <Suspense fallback={null}>
              <RaceTrackStack />
            </Suspense>
          )}
        </div>

      </div>
    </section>
  );
};

export default CinematicHero;
