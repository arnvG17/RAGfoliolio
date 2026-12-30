import { LazyMotion, domAnimation } from "framer-motion";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import NotFound from "./pages/NotFound";
const RagManager = lazy(() => import("./pages/RagManager"));
const BlogsList = lazy(() => import("./pages/BlogsList"));
const StudyTopic = lazy(() => import("./pages/StudyTopic"));
import { studyTopics } from "./pages/studyTopics";
const GeistPixelBlogPost = lazy(() => import("./pages/GeistPixelBlogPost"));
import Noise from "./components/Noise";
import DitherTrail from "./components/cursor-dither-trail";
import Navigation from "./components/Navigation";
import CinematicHero from "./components/CinematicHero";
import ProjectsSection from "./components/ProjectsSection";
import ContactSection from "./components/ContactSection";
import ChatWidget from "./components/ChatWidget.jsx";

import "./font/fonts.css";
import "./portfolio.css";

function PortfolioHome() {
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") === "light";
    } catch {
      return false;
    }
  });
  function toggleTheme() {
    setLight(!light);
    try {
      localStorage.setItem("portfolio-theme", light ? "dark" : "light");
    } catch {
      /* Private browsing may disable storage. */
    }
  }

  useEffect(() => {
    const smoothScroll = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let lenis: Lenis | undefined;
    function updateScrolling() {
      lenis?.destroy();
      lenis = undefined;
      if (!smoothScroll.matches) return;
      lenis = new Lenis({
        duration: 1,
        wheelMultiplier: 0.8,
        autoRaf: true,
        anchors: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
    }
    updateScrolling();
    smoothScroll.addEventListener("change", updateScrolling);
    return () => {
      smoothScroll.removeEventListener("change", updateScrolling);
      lenis?.destroy();
    };
  }, []);

  return (
    <LazyMotion features={domAnimation}>
      <div className="relative portfolio" data-theme={light ? "light" : "dark"}>
        <div className="portfolio-texture" aria-hidden="true">
          <Noise />
        </div>
        <DitherTrail trailColor={light ? "#087238" : "#D0FBB6"} />
        <Navigation light={light} toggleTheme={toggleTheme} />
        <main>
          <CinematicHero />
          <ChatWidget />
          <div id="further-content">
            <ProjectsSection />
            <ContactSection />
          </div>
        </main>
      </div>
    </LazyMotion>
  );
}

const App = () => (
  <BrowserRouter>
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<PortfolioHome />} />
        <Route path="/rag" element={<RagManager />} />
        <Route path="/rag-manager" element={<RagManager />} />
        <Route path="/blogs" element={<BlogsList />} />
        {studyTopics.map(({ slug, title }) => (
          <Route
            key={slug}
            path={`/blogs/${slug}`}
            element={<StudyTopic title={title} />}
          />
        ))}
        <Route
          path="/blogs/introducing-geist-pixel"
          element={<GeistPixelBlogPost />}
        />

        {/* Catch-all route for 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default App;
