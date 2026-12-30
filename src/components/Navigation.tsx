import { jumpToScene } from "./useSectionProgress";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";

const Navigation = ({
  light,
  toggleTheme,
}: {
  light: boolean;
  toggleTheme: () => void;
}) => {
  const [activeSection, setActiveSection] = useState("home");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  // Pixel endpoints let the browser interpolate width during viewport changes.
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => bar.current?.style.setProperty(
      "--nav-viewport", document.documentElement.clientWidth + "px",
    );
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Watch hash changes on home page to scroll to section
  useEffect(() => {
    if (isHomePage && location.hash) {
      const sectionId = location.hash.replace("#", "");
      if (sectionId === "about" || sectionId === "stack") {
        // Pin spacing must be measured before navigating to a scene on first load.
        let timer: number;
        const go = () => {
          timer = window.setTimeout(() => jumpToScene(sectionId === "about" ? 0.245 : 0.35), 300);
        };
        if (document.querySelector(".pin-spacer #home")) go();
        else window.addEventListener("cinematic-ready",go,{once:true});
        return () => {
          window.removeEventListener("cinematic-ready",go);
          window.clearTimeout(timer);
        };
      }
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          });
        }
      }, 300);
    }
  }, [location.hash, isHomePage]);

  // Set blogs active when navigating to blogs route
  useEffect(() => {
    if (!isHomePage) {
      if (location.pathname.startsWith("/blogs")) {
        setActiveSection("blogs");
      }
    }
  }, [location.pathname, isHomePage]);

  useEffect(() => {
    // Persistent record of intersection statuses to avoid delta-only layout updates
    const intersectionStates: Record<string, boolean> = {};

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          intersectionStates[entry.target.id] = entry.isIntersecting;
        });

        // Determine active section based on scroll priority (bottom-to-top)
        let active = "home";
        if (intersectionStates["contact"]) {
          active = "contact";
        } else if (intersectionStates["projects"]) {
          active = "projects";
        } else if (intersectionStates["stack"]) {
          active = "stack";
        } else if (intersectionStates["expertise"]) {
          active = "expertise";
        } else if (intersectionStates["about"]) {
          active = "about";
        } else if (intersectionStates["home"]) {
          active = "home";
        }

        if (isHomePage) {
          setActiveSection(active);
        }
      },
      {
        threshold: 0,
        rootMargin: "-25% -12% -60% -12%",
      },
    );

    const sections = [
      "home",
      "about",
      "expertise",
      "stack",
      "projects",
      "contact",
    ];

    if (isHomePage) {
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    return () => {
      if (isHomePage) {
        sections.forEach((id) => {
          const el = document.getElementById(id);
          if (el) observer.unobserve(el);
        });
      }
    };
  }, [isHomePage]);

  const scrollToSection = (sectionId: string) => {
    setIsMenuOpen(false);

    if (sectionId === "blogs") {
      navigate("/blogs");
      return;
    }

    if (!isHomePage) {
      navigate(`/#${sectionId}`);
      return;
    }

    if (sectionId === "about" || sectionId === "stack")
      return jumpToScene(sectionId === "about" ? 0.245 : 0.35);
    if (sectionId === "home") {
      window.scrollTo({
        top: 0,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  };

  const navLinks = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "stack", label: "Stack" },
    { id: "projects", label: "Projects" },
    { id: "contact", label: "Contact" },
    { id: "blogs", label: "Blogs" },
  ];

  return (
    <>
      <nav
        ref={bar}
        data-expanded={activeSection === "stack" || activeSection === "projects"}
        className={`fixed top-6 z-[100] transition-all duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]
          backdrop-blur-xl border rounded-full 
          flex items-center justify-between py-3 px-6 md:px-8
          left-1/2 -translate-x-1/2 w-[92%]
          max-w-[1480px] bg-black/85 border-white/15`}
      >
        {/* Logo */}
        <div
          className="flex items-center space-x-2 cursor-pointer"
          onClick={() => scrollToSection("home")}
        >
          <span className="text-xl text-accent">⚛</span>
          <span className="text-2xl text-foreground tracking-normal">arnv</span>
        </div>

        {/* Desktop Links */}
        <div className={"hidden md:flex items-center gap-3 lg:gap-9"}>
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className={`transition-all duration-300 text-sm tracking-normal hover:text-accent relative group
                ${activeSection === link.id ? "text-accent" : "text-foreground/75"}`}
            >
              {link.label}
              <span
                className={`absolute -bottom-1 left-0 w-0 h-[1.5px] bg-accent transition-all duration-300 group-hover:w-full ${activeSection === link.id ? "w-full" : ""}`}
              />
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
          >
            <Sun size={18} />
            <Moon size={18} />
          </button>
          <Button
            asChild
            variant="default"
            size="sm"
            className="hidden md:flex rounded-full bg-accent text-accent-foreground hover:bg-accent/90 px-6"
          >
            <a href="/Arnav_Gawandi_Resume.pdf" download>
              Resume
            </a>
          </Button>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-white/5 border border-white/10 text-foreground"
            aria-label="Open menu"
            onClick={() => setIsMenuOpen(true)}
          >
            <Menu size={20} />
          </button>
        </div>
      </nav>

      {/* Mobile Sidebar Navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Dark Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[90] md:hidden bg-black/60 backdrop-blur-sm"
              onClick={() => setIsMenuOpen(false)}
            />

            {/* Sliding Sidebar Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              data-lenis-prevent
              className="mobile-drawer fixed top-0 right-0 h-full w-[300px] z-[100] md:hidden bg-background/95 backdrop-blur-2xl border-l border-white/10 p-6 flex flex-col justify-between shadow-2xl"
            >
              <div>
                {/* Header inside Sidebar */}
                <div className="flex items-center justify-between mb-12 mt-2">
                  <div
                    className="flex items-center space-x-2 cursor-pointer"
                    onClick={() => scrollToSection("home")}
                  >
                    <span className="text-xl text-accent">⚛</span>
                    <span className="text-2xl text-foreground tracking-normal">
                      arnv
                    </span>
                  </div>
                  <button
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 border border-white/10 text-foreground hover:bg-white/10 transition-colors"
                    aria-label="Close menu"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Vertical Navigation Links */}
                <div className="flex flex-col gap-5">
                  {navLinks.map((link) => (
                    <button
                      key={link.id}
                      onClick={() => scrollToSection(link.id)}
                      className={`text-left text-xl transition-all duration-300 py-3 border-b border-white/5 hover:text-accent flex items-center justify-between group
                        ${activeSection === link.id ? "text-accent font-pixel-square" : "text-foreground/70"}`}
                    >
                      <span>{link.label}</span>
                      <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity text-accent">
                        ➔
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sidebar Footer */}
              <div className="flex flex-col gap-4 pb-8">
                <div className="h-px w-full bg-white/10 my-4" />
                <Button
                  asChild
                  className="w-full h-12 rounded-full bg-accent text-accent-foreground hover:bg-accent/90 transition-all font-medium"
                >
                  <a
                    href="/Arnav_Gawandi_Resume.pdf"
                    download
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Download Resume
                  </a>
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navigation;
