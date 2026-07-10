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
        } else if (intersectionStates["sandbox"]) {
          active = "sandbox";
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
          setIsFullWidth(active === "stack" || active === "projects" || active === "sandbox");
        }
      },
      { 
        threshold: 0.1, 
        rootMargin: "-10% 0px -10% 0px"
      }
    );

    const sections = ["home", "about", "expertise", "stack", "projects", "sandbox", "contact"];
    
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
    { id: "sandbox", label: "Sandbox" },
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
        <div className="flex items-center space-x-2 text-lg font-pixel-square text-accent cursor-pointer" onClick={() => scrollToSection("home")}>
          <span className="text-xl">⚛</span> <span className="tracking-tighter">Arnv</span>
        </div>

        {/* Desktop Links */}
        <div className={`hidden md:flex items-center transition-all duration-700 ${isFullWidth ? "space-x-8" : "space-x-6"}`}>
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className={`transition-all duration-300 text-xs font-geist-mono tracking-wider uppercase hover:text-accent relative group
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
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed inset-0 z-[90] md:hidden bg-background/95 backdrop-blur-2xl flex flex-col items-center justify-center pt-20"
          >
            <div className="flex flex-col items-center gap-8 w-full px-12">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className={`text-2xl transition-colors tracking-widest uppercase
                    ${activeSection === link.id ? "text-accent font-pixel-square" : "text-foreground/50 font-geist-mono"}`}
                >
                  {link.label}
                </button>
              ))}
              <div className="h-px w-full bg-white/10 mt-4" />
              <Button
                asChild
                className="w-full h-14 rounded-2xl text-lg bg-accent text-accent-foreground"
              >
                <a href="/Arnav_Gawandi_Resume.pdf" download onClick={() => setIsMenuOpen(false)}>
                  Download Resume
                </a>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navigation;
