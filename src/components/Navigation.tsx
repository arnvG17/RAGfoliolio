import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isFullWidth, setIsFullWidth] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  // Watch hash changes on home page to scroll to section
  useEffect(() => {
    if (isHomePage && location.hash) {
      const sectionId = location.hash.replace("#", "");
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
    }
  }, [location.hash, isHomePage]);

  // Set blogs active when navigating to blogs route
  useEffect(() => {
    if (!isHomePage) {
      if (location.pathname.startsWith("/blogs")) {
        setActiveSection("blogs");
        setIsFullWidth(true);
      }
    }
  }, [location.pathname, isHomePage]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    
    // Persistent record of intersection statuses to avoid delta-only layout updates
    const intersectionStates: Record<string, boolean> = {};

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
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
          setIsFullWidth(active === "stack" || active === "projects");
        }
      },
      { 
        threshold: 0.1, 
        rootMargin: "-10% 0px -10% 0px"
      }
    );

    const sections = ["home", "about", "expertise", "stack", "projects", "contact"];
    
    if (isHomePage) {
      sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (isHomePage) {
        sections.forEach(id => {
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

    if (sectionId === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (sectionId === "about" && window.innerWidth > 900) {
      const hero = document.getElementById("home");
      if (hero) {
        // Pinned scroll calculation:
        // CinematicHero trigger end is "+=800%" on desktop.
        // Scroll distance corresponding to About (progress p ~0.29) is offsetTop + 2.3 * window.innerHeight.
        const scrollDistance = hero.offsetTop + 2.3 * window.innerHeight;
        window.scrollTo({ top: scrollDistance, behavior: "smooth" });
        return;
      }
    }

    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navLinks = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "projects", label: "Projects" },
    { id: "contact", label: "Contact" },
    { id: "blogs", label: "Blogs" }
  ];

  return (
    <>
      <nav
        className={`fixed top-6 z-[100] transition-all duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]
          backdrop-blur-xl border rounded-full 
          flex items-center justify-between py-3 px-6 md:px-8
          left-1/2 -translate-x-1/2 w-[92%]
          ${isFullWidth 
            ? "md:left-1/2 md:w-[94%] max-w-[1400px] bg-background/80 border-white/20 shadow-2xl py-4" 
            : "md:left-[30%] md:w-[600px] bg-background/40 border-white/10 shadow-lg"}`}
      >
        {/* Logo */}
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => scrollToSection("home")}>
          <span className="text-xl text-accent">⚛</span>
          <span className="text-2xl text-white/90 tracking-normal">arnv</span>
        </div>

        {/* Desktop Links */}
        <div className={`hidden md:flex items-center transition-all duration-700 ${isFullWidth ? "space-x-8" : "space-x-6"}`}>
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className={`transition-all duration-300 text-xs tracking-normal hover:text-accent relative group
                ${activeSection === link.id ? "text-accent animate-pulse" : "text-foreground/75"}`}
            >
              {link.label}
              <span className={`absolute -bottom-1 left-0 w-0 h-[1.5px] bg-accent transition-all duration-300 group-hover:w-full ${activeSection === link.id ? "w-full" : ""}`} />
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          <Button
            asChild
            variant="default"
            size="sm"
            className="hidden md:flex rounded-full bg-accent text-accent-foreground hover:bg-accent/90 px-6"
          >
            <a href="/Arnav_Gawandi_Resume.pdf" download>Resume</a>
          </Button>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-white/5 border border-white/10 text-foreground"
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
              className="fixed top-0 right-0 h-full w-[300px] z-[100] md:hidden bg-background/95 backdrop-blur-2xl border-l border-white/10 p-6 flex flex-col justify-between shadow-2xl"
            >
              <div>
                {/* Header inside Sidebar */}
                <div className="flex items-center justify-between mb-12 mt-2">
                  <div className="flex items-center space-x-2 cursor-pointer" onClick={() => scrollToSection("home")}>
                    <span className="text-xl text-accent">⚛</span>
                    <span className="text-2xl text-white/90 tracking-normal">arnv</span>
                  </div>
                  <button 
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 border border-white/10 text-foreground hover:bg-white/10 transition-colors"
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
                      <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity text-accent">➔</span>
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
                  <a href="/Arnav_Gawandi_Resume.pdf" download onClick={() => setIsMenuOpen(false)}>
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
