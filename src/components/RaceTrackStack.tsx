import RaceView from "./race/RaceView";
import { useRef, useState, useLayoutEffect } from "react";
import {
  SiReact,
  SiTypescript,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiFirebase,
  SiPython,
  SiCplusplus,
} from "react-icons/si";
import { FaRobot, FaProjectDiagram } from "react-icons/fa";
import { ArrowLeft, ArrowRight, Boxes } from "lucide-react";
import { jumpToScene, useSectionProgress } from "./useSectionProgress";
import "./RaceTrackStack.css";

const stops = [
  [
    SiReact,
    "React.js",
    "Frontend",
    "I build reusable components for interactive interfaces and keep state close to the views that use it.",
  ],
  [
    SiTypescript,
    "TypeScript",
    "Language",
    "I share types between the browser and server to catch changes in API responses as I code.",
  ],
  [
    SiNodedotjs,
    "Node.js",
    "Runtime",
    "I use asynchronous services to handle API requests and stream responses from AI models.",
  ],
  [
    SiExpress,
    "Express",
    "Backend",
    "I define API routes and use middleware to validate requests before they reach the application.",
  ],
  [
    SiMongodb,
    "MongoDB",
    "Database",
    "I model evolving data as documents and index the fields that drive frequent queries.",
  ],
  [
    SiFirebase,
    "Firebase",
    "Backend",
    "I use authentication and real-time updates to keep shared app data in sync.",
  ],
  [
    SiPython,
    "Python",
    "Language",
    "I write data pipelines that clean documents and prepare them for search and retrieval.",
  ],
  [
    FaRobot,
    "LangChain",
    "AI",
    "I connect language models to retrieval tools so answers can draw on relevant documents.",
  ],
  [
    SiCplusplus,
    "C++ & Java",
    "Systems",
    "I use these languages to explore data structures, algorithms and performance tradeoffs.",
  ],
  [
    FaProjectDiagram,
    "n8n",
    "Automation",
    "I connect webhooks, APIs and AI tools to automate repetitive work across services.",
  ],
  [
    Boxes,
    "Web3 & AI",
    "Integration",
    "I build interfaces that bring wallet interactions and AI assistance into web apps.",
  ],
] as const;
const names = stops.map(([, name]) => name);
const route =
  "M210 490 C46 490 30 301 140 235 L348 104 Q387 78 457 78 H602 C712 78 713 190 621 211 L441 248 C350 268 369 389 480 363 L795 272 C958 220 986 478 816 490 Z";

export default function RaceTrackStack() {
  const section = useRef<HTMLElement>(null);
  const road = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const car = useRef<SVGGElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reducedIndex = useRef(0);
  const count = stops.length;
  const [Icon, name, category, description] =
    stops[Math.min(active, count - 1)];
  useLayoutEffect(() => {
    const path = road.current!;
    const length = path.getTotalLength();
    plane
      .current!.querySelectorAll<HTMLButtonElement>("button")
      .forEach((button, i) => {
        const point = path.getPointAtLength((length * i) / count);
        button.style.left = point.x / 10 + "%";
        button.style.top = point.y / 5.6 + "%";
      });
  }, [count]);

  function draw(position: number, reduced: boolean) {
    const path = road.current!;
    const length = path.getTotalLength();
    const distance = (length * position) / count;
    trail.current!.style.strokeDashoffset = String(1 - position / count);
    const point = path.getPointAtLength(distance);
    const next = path.getPointAtLength(distance + 1);
    const angle =
      (Math.atan2(next.y - point.y, next.x - point.x) * 180) / Math.PI;
    car.current!.setAttribute(
      "transform",
      `translate(${point.x} ${point.y}) rotate(${angle})`,
    );
    plane.current!.style.transform = `rotateX(${reduced ? 37 : 37 + 4 * Math.sin(position * 0.62)}deg) rotateZ(${reduced ? -8 : -14 + position * 2.4}deg)`;
    setActive(
      position >= count ? count : Math.min(count - 1, Math.round(position)),
    );
  }
  // Finish the circuit early enough to hold the game poster before the panel exits.
  const driveSpan = 0.24;
  useSectionProgress(section, 0.35, 0.65, (p, reduced) =>
    draw(
      reduced
        ? reducedIndex.current
        : Math.min(count, (p * 0.3 * count) / driveSpan),
      reduced,
    ),
  );
  function go(index: number) {
    const i = (index + count + 1) % (count + 1);
    reducedIndex.current = i;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) draw(i, true);
    else jumpToScene(i === count ? 0.615 : 0.35 + (driveSpan * i) / count);
  }
  return (
    <section ref={section} id="stack" className="circuit">
      <div className="pit" aria-hidden={active === count}>
        <h2>✦ my tech stack</h2>
        <div className="track-view">
          <div className="track-grid" aria-hidden="true" />
          <div ref={plane} className="track-plane">
            <svg className="road-art" viewBox="0 0 1000 560" aria-hidden="true">
              <path ref={road} id="lap" d={route} fill="none" />
              <g fill="none">
                <use href="#lap" stroke="#070908" strokeWidth="78" y="26" />
                <use href="#lap" stroke="#434b46" strokeWidth="76" y="20" />
                <use href="#lap" stroke="#88938c" strokeWidth="76" y="9" />
                <use href="#lap" stroke="#ebefeb" strokeWidth="76" />
                <use
                  href="#lap"
                  stroke="#177d46"
                  strokeWidth="76"
                  strokeDasharray="18 18"
                />
                <use href="#lap" stroke="#222826" strokeWidth="62" />
                <use
                  href="#lap"
                  stroke="#b4c3bb"
                  strokeWidth="2"
                  strokeDasharray="12 10"
                />
                <path
                  ref={trail}
                  d={route}
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                  stroke="#5dff86"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className="lap-trail"
                />
              </g>
              <defs>
                <pattern
                  id="checkers"
                  width="16"
                  height="16"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="16" height="16" fill="#151b18" />
                  <path fill="white" d="M0 0h8v8H0zM8 8h8v8H8z" />
                </pattern>
              </defs>
              <rect
                x="251"
                y="458"
                width="32"
                height="64"
                fill="url(#checkers)"
              />
              <g ref={car}>
                <path
                  d="M-26 -15h49M-26 15h49"
                  stroke="#949d94"
                  strokeWidth="2"
                />
                <path
                  d="M-17 -16v32M18 -16v32"
                  stroke="#080a0b"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <path
                  d="M-33 -18h6v36h-6zM-26 -7L-6 -14H8L14 -6L30 -3V3L14 6L8 14H-6L-26 7ZM28 -17h6v34h-6Z"
                  fill="#6dff55"
                  stroke="#0d2012"
                  strokeWidth="2"
                />
                <ellipse
                  rx="9"
                  ry="6"
                  fill="#121513"
                  stroke="#ebffec"
                  strokeWidth="2"
                />
              </g>
            </svg>
            {stops.map(([Symbol, label], i) => (
              <button
                title={label}
                key={label}
                aria-label={label}
                aria-pressed={active === i}
                onClick={() => go(i)}
              >
                <Symbol aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <div className="pit-info">
          <div className="micro">
            <i />
            Checkpoint {String(active + 1).padStart(2, "0")} / {count} &nbsp; ·
            &nbsp; {category}
          </div>
          <h3 key={name}>
            <Icon />
            {name}
          </h3>
          <p key={description}>{description}</p>
          <div className="track-actions">
            <button
              aria-label="Previous technology"
              onClick={() => go(active - 1)}
            >
              <ArrowLeft />
            </button>
            <button aria-label="Next technology" onClick={() => go(active + 1)}>
              <ArrowRight />
            </button>
            <button className="race-shortcut" onClick={() => go(count)}>
              Race preview
            </button>
            {stops.map(([, label], i) => (
              <b key={label} className={i <= active ? "passed" : ""} />
            ))}
          </div>
        </div>
      </div>
      <div className="race-poster" aria-hidden={active !== count}>
        {active === count && <img src="/tech-circuit.webp" alt="" />}
        <button className="race-back" onClick={() => go(count - 1)}>
          <ArrowLeft size={17} /> Tech stack
        </button>
        <div className="race-title">
          <span>Time trial · 1 lap</span>
          <h3>
            Tech <em>Circuit</em>
          </h3>
        </div>
        <RaceView path={road} names={names} />
      </div>
    </section>
  );
}
