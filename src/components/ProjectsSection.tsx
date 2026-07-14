import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight } from "lucide-react";
import { motion, useSpring } from "framer-motion";
import React, { useState, useEffect, useRef } from "react";

const SPRING = {
  mass: 0.1,
  damping: 10,
  stiffness: 131,
};

const ProjectsSection = () => {
  const xSpring = useSpring(0, SPRING);
  const ySpring = useSpring(0, SPRING);
  const opacitySpring = useSpring(0, SPRING);
  const scaleSpring = useSpring(0, SPRING);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const bounds = sectionRef.current.getBoundingClientRect();
    xSpring.set(e.clientX - bounds.left);
    ySpring.set(e.clientY - bounds.top);

    // Detect if hovering over interactive elements
    const target = e.target as HTMLElement;
    const isInteractive = target.closest("a, button, [role='button'], .cursor-pointer") !== null;
    setIsHoveringInteractive(isInteractive);
  };

  const handlePointerEnter = () => {
    opacitySpring.set(1);
    scaleSpring.set(isHoveringInteractive ? 1.8 : 1);
  };

  const handlePointerLeave = () => {
    opacitySpring.set(0);
    scaleSpring.set(0);
  };

  useEffect(() => {
    scaleSpring.set(isHoveringInteractive ? 1.8 : 1);
  }, [isHoveringInteractive, scaleSpring]);

  const projects = [

    {
      title: "Building Zizou AI-Coding Harness",
      category: "AI Harness",
      year: "2026",
      description:
        " A local LLM Compatible  AI coding harness for the IDE ",
      image: "/image.png",
      link: "https://zizou.arnv.in/",
    },
    {
      title: "AI Driven Machine Learning Playground",
      category: "ML Playground",
      year: "2025",
      description:
        "A ML Playground for everyone who want to Learn Ai-Assited Machine Learing and Get Intuitive Visualizers  ",
      image: "/image copy.png",
      link: "https://forge.mainframe.arnv.in/",
    },
    {
      title: "Lakeside-Podcasting App",
      category: "Podcasting App",
      year: "2026",
      description:
        "A Video Conference and Recording app for Podcasters and Educators, with cloud-storage and real-time transcriptions",
      image: "/Screenshot 2026-01-18 214311.png",
      link: "https://lakeside.arnv.in /",
    },
    {
      title: "The Noting App",
      category: "AI Integration",
      year: "2025",
      description:
        "AI-Based Notes summarizer with Inbuilt RAG chatbot and Quiz",
      image: "/Screenshot 2025-12-24 183856.png",
      link: "https://thenotingapp.arnv.in/",
    },
    {
      title: "Konkanai AgroTourism",
      category: "Digital Brochure",
      year: "2025",
      description:
        "A Work in progress Digital brochure for an AgroTourism Agency",
      image: "/Screenshot 2025-08-16 160445.png",
      link: "https://konkanai-ccyn.vercel.app/",
    },
    {
      title: "Pokedex",
      category: "Full Stack Project, API",
      year: "2024",
      description:
        "PokeAPI based Pokedex using react and node with caching",
      image: "/Screenshot 2025-08-16 160212.png",
      link: "https://pokedb-sj8s.vercel.app/",
    },

    {
      title: "Recursion",
      category: "Portfolio",
      year: "2025",
      description: " ",
      image: "/Screenshot 2025-12-24 183856.png",
      link: "https://thenotingapp.vercel.app/",
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="projects"
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className="relative pt-16 md:pt-20 pb-4 px-6 overflow-hidden bg-background md:cursor-none"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="relative mb-16 overflow-hidden py-10 w-full flex flex-col items-center">
          <motion.div
            className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 font-pixel-square text-6xl sm:text-8xl md:text-[11vw] uppercase tracking-[-0.08em] whitespace-nowrap text-white"
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            whileInView={{ opacity: 0.05, scale: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            PROJECTS
          </motion.div>
          <div className="flex items-center gap-3 relative z-10">
            <span className="text-accent text-base">✦</span>
            <span className="font-instrument-thin-italic text-accent text-3xl sm:text-4xl italic tracking-wide">
              selected works
            </span>
          </div>
        </div>


        {/* Projects Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {projects.map((project, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <Card
                className="bg-card/50 border-border/30 overflow-hidden group hover:border-white/10 transition-colors"
              >
                <div className="aspect-video overflow-hidden relative">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-pixel-circle-italic text-accent text-xs italic tracking-wide">
                      {project.category}
                    </span>
                    <span className="text-muted-foreground font-geist-mono text-xs opacity-60">
                      {project.year}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-clash font-medium text-white tracking-tight leading-[1.05] mb-3 group-hover:text-accent transition-colors duration-500">
                    {project.title}
                  </h3>
                  <p className="text-muted-foreground font-geist-sans text-xs mb-4 leading-relaxed font-light">
                    {project.description}
                  </p>

                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="text-accent px-3 py-1 font-instrument-thin-italic italic text-base transition-colors hover:text-white"
                  >
                    <a href={project.link} target="_blank" rel="noopener noreferrer">
                      View Project <ArrowUpRight className="w-3 h-3 ml-1 inline animate-pulse" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {isMounted && (
        <motion.div
          style={{
            x: xSpring,
            y: ySpring,
            opacity: opacitySpring,
            scale: scaleSpring,
          }}
          className="pointer-events-none absolute left-0 top-0 rounded-full w-4 h-4 bg-gradient-to-r from-[#00f0ff] to-[#d000ff] z-50 hidden md:block -translate-x-1/2 -translate-y-1/2"
        />
      )}
    </section>
  );
};

export default ProjectsSection;
