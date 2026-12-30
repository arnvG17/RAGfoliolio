import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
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

const queryClient = new QueryClient();

const App = () => {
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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 2.2,
      wheelMultiplier: 0.8,
      touchMultiplier: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      gestureOrientation: "both",
      autoRaf: true,
      anchors: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    return () => lenis.destroy();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={null}>
            <Routes>
              <Route
                path="/"
                element={
                  <div
                    className="relative portfolio"
                    data-theme={light ? "light" : "dark"}
                  >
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
                }
              />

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
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
