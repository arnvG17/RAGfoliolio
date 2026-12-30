import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Maximize2, Pause, Play, X } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import "./ProjectsSection.css";

type Project = {
  id: number;
  title: string;
  category: string;
  description: string;
  url: string;
};

const projects: Project[] = [
  {
    id: 8,
    title: "Stemify",
    category: "Audio tools",
    url: "https://stemify.arnv.in/",
    description:
      "Isolate vocals, split tracks into stems and adjust pitch or tempo in the browser.",
  },
  {
    id: 1,
    title: "Zizou",
    category: "Developer tools",
    url: "https://zizou.arnv.in/",
    description:
      "A terminal coding agent that works with cloud models and local Ollama setups.",
  },
  {
    id: 9,
    title: "Lunar",
    category: "Voice notes",
    url: "https://sona-voice-notes.kriv.workers.dev/",
    description:
      "Record or import audio and search your voice notes. The live app requires sign-in.",
  },
  {
    id: 2,
    title: "Forge",
    category: "Machine learning",
    url: "https://forge.mainframe.arnv.in/",
    description:
      "Describe a model or write Python directly, then run scikit-learn experiments in the browser.",
  },
  {
    id: 3,
    title: "Lakeside",
    category: "Recording studio",
    url: "https://lakeside.arnv.in/",
    description:
      "A shared studio for podcast recording, live transcription and remote collaboration.",
  },
  {
    id: 4,
    title: "The Noting App",
    category: "Study tools",
    url: "https://thenotingapp.vercel.app/",
    description:
      "Turn a PDF, Word document or text file into organized study notes.",
  },
  {
    id: 5,
    title: "Konkanai",
    category: "Ecotourism",
    url: "https://konkanai-ccyn.vercel.app/",
    description:
      "Explore the trails, waterfalls and outdoor activities of the Konkan region.",
  },
  {
    id: 6,
    title: "Pokédex",
    category: "API explorer",
    url: "https://pokedb-sj8s.vercel.app/",
    description:
      "Search a retro handheld interface backed by React, Node.js and cached PokéAPI data.",
  },
  {
    id: 7,
    title: "Recursion",
    category: "Portfolio",
    url: "https://arnv.in/",
    description:
      "An earlier iteration of this portfolio, with a scroll-driven Formula 1 sequence.",
  },
];

function ProjectCard({
  project,
  index,
  active,
  loadPoster,
  select,
  expand,
}: {
  project: Project;
  index: number;
  active: boolean;
  loadPoster: boolean;
  select: (id: number | null) => void;
  expand: () => void;
}) {
  const { id, url, title, category, description } = project;
  const reduced = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const hovering = useRef(false);
  useEffect(() => {
    const player = video.current;
    if (!player || !active) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) select(null);
    });
    observer.observe(player);
    return () => observer.disconnect();
  }, [active, select]);
  return (
    <m.article
      className="work"
      style={{ "--slot": index % 3 } as React.CSSProperties}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px" }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.07 }}
    >
      <div
        className="work-preview"
        onPointerEnter={(event) => {
          if (!reduced && event.pointerType === "mouse" && !active && !failed) {
            hovering.current = true;
            select(id);
          }
        }}
        onPointerLeave={() => {
          if (hovering.current && active) select(null);
          hovering.current = false;
        }}
      >
        {loadPoster && (
          <img
            loading="lazy"
            decoding="async"
            src={`/folio/poster-${id}.webp`}
            alt={title + " website"}
          />
        )}
        {active && (
          <video
            ref={video}
            src={`/folio/demo-${id}.mp4`}
            muted
            loop
            playsInline
            autoPlay
            onError={() => {
              setFailed(true);
              select(null);
            }}
            aria-hidden="true"
          />
        )}
        {!failed && (
          <>
            <button
              className="preview-toggle"
              aria-label={(active ? "Pause " : "Play ") + title + " demo"}
              onClick={() => {
                hovering.current = false;
                select(active ? null : id);
              }}
            >
              {active ? <Pause size={15} /> : <Play size={15} />}{" "}
              {active ? "Pause" : "Play demo"}
            </button>
            <button
              className="preview-expand"
              aria-label={"Expand " + title + " demo"}
              onClick={expand}
            >
              <Maximize2 size={17} />
            </button>
          </>
        )}
      </div>
      <div className="work-copy">
        <div className="micro">
          {String(index + 1).padStart(2, "0")} &nbsp;/&nbsp; {category}
        </div>
        <h3>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {title}
            <ArrowUpRight />
          </a>
        </h3>
        {description && <p>{description}</p>}
      </div>
    </m.article>
  );
}

export default function ProjectsSection() {
  const [active, select] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Project | null>(null);
  const [loadPosters, setLoadPosters] = useState(false);
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const projectsSection = section.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setLoadPosters(true);
      observer.disconnect();
    }, { rootMargin: "600px 0px" });
    observer.observe(projectsSection);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="projects" ref={section}>
      <h2>✦ selected works</h2>
      <div className="works-grid">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            active={active === project.id}
            loadPoster={loadPosters}
            select={select}
            expand={() => {
              select(null);
              setExpanded(project);
              dialog.current?.showModal();
            }}
          />
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Project demo"
        data-lenis-prevent
        onClose={() => setExpanded(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        {expanded && (
          <div>
            <header>
              <a href={expanded.url} target="_blank" rel="noopener noreferrer">
                {expanded.title}
                <ArrowUpRight size={18} />
              </a>
              <button
                aria-label="Close demo"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </header>
            <video
              key={expanded.id}
              src={`/folio/demo-${expanded.id}.mp4`}
              muted
              controls
              playsInline
              autoPlay
              loop
            />
          </div>
        )}
      </dialog>
    </section>
  );
}
