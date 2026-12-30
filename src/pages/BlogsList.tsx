import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sun, Moon, ArrowUpRight } from "lucide-react";

interface BlogPost {
  id: string;
  slug: string;
  num: string;
  title: string;
  titleSerif: string; // The italic serif part of the title
  titleNormal: string; // The normal pixel part
  category: string;
  readTime: string;
  date: string;
  fontClass: string;
  excerpt: string;
  speed: string;
  capacity: string;
  keywords: { text: string; font: string }[];
}

const BlogsList = () => {
  const [isLightMode, setIsLightMode] = useState(true);
  const [showScanlines, setShowScanlines] = useState(false);

  // Set default theme state on mount
  useEffect(() => {
    const body = document.body;
    // Default to light mode (warm off-white) on mount for the blog
    setIsLightMode(true);
    document.documentElement.classList.add("light");
    body.classList.add("bg-[#F8F6F2]", "text-[#1c1d1f]");
    body.classList.remove("bg-background", "text-foreground", "bg-[#101524]", "text-[#e3e4e6]");

    return () => {
      // Reset body classes when leaving the blog page
      body.classList.remove("bg-[#F8F6F2]", "text-[#1c1d1f]", "bg-[#101524]", "text-[#e3e4e6]");
      document.documentElement.classList.remove("light");
      body.classList.add("bg-background", "text-foreground");
    };
  }, []);

  const toggleTheme = () => {
    const nextMode = !isLightMode;
    setIsLightMode(nextMode);
    
    // Apply local light/dark classes to document/body elements
    const body = document.body;
    if (nextMode) {
      document.documentElement.classList.add("light");
      body.classList.add("bg-[#F8F6F2]", "text-[#1c1d1f]");
      body.classList.remove("bg-[#101524]", "text-[#e3e4e6]");
    } else {
      document.documentElement.classList.remove("light");
      body.classList.remove("bg-[#F8F6F2]", "text-[#1c1d1f]");
      body.classList.add("bg-[#101524]", "text-[#e3e4e6]");
    }
  };

  const blogPosts: BlogPost[] = [
    {
      id: "1",
      slug: "introducing-geist-pixel",
      num: "01",
      title: "Introducing Geist Pixel",
      titleNormal: "introducing geist",
      titleSerif: "pixel",
      category: "specimen",
      readTime: "4 min",
      date: "06.02.26",
      speed: "95MB/s",
      capacity: "16GB",
      fontClass: "font-pixel-square",
      excerpt: "Today, we're expanding the Geist font family with Geist Pixel. A bitmap-inspired typeface built on the same foundations as Geist Sans and Geist Mono, reinterpreted through a strict pixel grid.",
      keywords: [
        { text: "Geist Pixel", font: "font-pixel-square" },
        { text: "Bitmap", font: "font-pixel-grid" },
        { text: "Vercel", font: "font-pixel-circle" }
      ]
    },
    {
      id: "2",
      slug: "pixelated-brutalism-in-modern-design",
      num: "02",
      title: "Pixelated Brutalism in Modern Design",
      titleNormal: "pixelated",
      titleSerif: "brutalism",
      category: "aesthetics",
      readTime: "3 min",
      date: "18.02.26",
      speed: "90MB/s",
      capacity: "8GB",
      fontClass: "font-pixel-grid",
      excerpt: "Why digital products are returning to hard borders, raw grids, and low-res typography. We explore the nostalgia, engineering constraints, and raw visual power of brutalist interfaces.",
      keywords: [
        { text: "Brutalism", font: "font-pixel-grid" },
        { text: "Grids", font: "font-pixel-line" },
        { text: "Aesthetics", font: "font-pixel-triangle" }
      ]
    },
    {
      id: "3",
      slug: "typography-for-ai-interfaces",
      num: "03",
      title: "Typography for AI Interfaces",
      titleNormal: "typography for",
      titleSerif: "ai flows",
      category: "ai flows",
      readTime: "5 min",
      date: "01.03.26",
      speed: "80MB/s",
      capacity: "32GB",
      fontClass: "font-pixel-circle",
      excerpt: "As interfaces shift from static pages to dynamic, AI-driven flows, how does our choice of text scale? Aligning pixel-perfect grids with fluid, LLM-generated layouts.",
      keywords: [
        { text: "AI Workflows", font: "font-pixel-circle" },
        { text: "Dynamic", font: "font-pixel-triangle" },
        { text: "Typography", font: "font-pixel-square" }
      ]
    },
    {
      id: "4",
      slug: "crafting-highly-functional-variants",
      num: "04",
      title: "Crafting Highly Functional Variants",
      titleNormal: "highly functional",
      titleSerif: "variants",
      category: "engineering",
      readTime: "4 min",
      date: "14.03.26",
      speed: "92MB/s",
      capacity: "4GB",
      fontClass: "font-pixel-triangle",
      excerpt: "Building decorative fonts that don't break in production. How vertical metrics alignment, character sets, and glyph density variants make fonts readable at any viewport size.",
      keywords: [
        { text: "Vertical Metrics", font: "font-pixel-triangle" },
        { text: "Scaling", font: "font-pixel-line" },
        { text: "Glyphs", font: "font-pixel-grid" }
      ]
    },
    {
      id: "5",
      slug: "the-line-style-exploration",
      num: "05",
      title: "The Line Style Exploration",
      titleNormal: "pixel line",
      titleSerif: "exploration",
      category: "creative",
      readTime: "6 min",
      date: "28.03.26",
      speed: "99MB/s",
      capacity: "64GB",
      fontClass: "font-pixel-line",
      excerpt: "Using Geist Pixel Line in canvas layouts, terminal prompts, and code displays. How custom vector rendering techniques open up the beauty of line-structured bitmap typography.",
      keywords: [
        { text: "Pixel Line", font: "font-pixel-line" },
        { text: "Canvas", font: "font-pixel-circle" },
        { text: "Vectors", font: "font-pixel-square" }
      ]
    }
  ];

  return (
    <div className={`min-h-screen transition-colors duration-300 relative overflow-hidden paper-grain ${
      isLightMode ? "bg-[#F8F6F2] text-[#1c1d1f]" : "bg-[#101524] text-[#e3e4e6]"
    }`}>
      
      {/* Local styles for paper grain, font pairing, and clean borders */}
      <style>{`
        .paper-grain {
          position: relative;
          --accent: 2 99% 70%; /* Coral: rgba(254, 111, 105, 1) */
          --accent-blue: 199 42% 59%; /* Steel Blue: rgba(107, 166, 194, 1) */
        }
        .text-accent-blue {
          color: hsl(var(--accent-blue));
        }
        .bg-accent-blue {
          background-color: hsl(var(--accent-blue));
        }
        .border-accent-blue {
          border-color: hsl(var(--accent-blue));
        }
        .paper-grain::before {
          content: "";
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 10;
          pointer-events: none;
          opacity: ${isLightMode ? "0.06" : "0.04"};
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
        }
        .text-stroke {
          -webkit-text-stroke: 1px currentColor;
          color: transparent;
        }
        .clean-border {
          border-color: currentColor;
          opacity: 0.15;
        }
        .writing-mode-vertical {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
      `}</style>

      {/* Scanline Effect Overlay (Optional, defaults to false now to keep it minimal) */}
      {showScanlines && (
        <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.02] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.15)_50%)] bg-[size:100%_4px]" />
      )}

      {/* Minimalist Top Navigation Header (Removed brackets) */}
      <header className="border-b border-current border-opacity-15 sticky top-0 bg-opacity-70 backdrop-blur-md z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 group">
            <span className="font-pixel-square text-sm leading-none transition-transform group-hover:-translate-x-1">←</span>
            <span className="font-pixel-grid tracking-tighter text-[10px]">HOME</span>
          </Link>
          
          <div className="font-instrument-italic text-2xl tracking-wide select-none">
            archives
          </div>

          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setShowScanlines(!showScanlines)}
              className={`px-2 py-0.5 border text-[9px] uppercase tracking-wider transition-colors ${
                isLightMode ? "border-black hover:bg-black hover:text-[#f5f2eb]" : "border-white hover:bg-white hover:text-black"
              } ${showScanlines ? "bg-accent text-black font-semibold" : ""}`}
            >
              CRT
            </button>
            <button
              onClick={toggleTheme}
              className={`p-1.5 border ${isLightMode ? "border-black hover:bg-black hover:text-white" : "border-white hover:bg-white hover:text-black"} transition-colors`}
              aria-label="Toggle Theme"
            >
              {isLightMode ? <Moon size={14} /> : <Sun size={14} />}
            </button>
          </div>
        </div>
      </header>

      {/* Asymmetric Header Section (No brackets, Instrument Serif Italic integration) */}
      <section className="border-b border-current border-opacity-15 py-12 px-4 relative">
        <div className="absolute right-8 bottom-4 text-6xl md:text-8xl font-bold opacity-[0.03] dark:opacity-[0.05] tracking-widest font-pixel-line select-none">
          01.12.18
        </div>
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="space-y-2">
            <span className="font-pixel-line text-[10px] uppercase tracking-widest block opacity-70">Arnav’s notes //</span>
            
            {/* Elegant Serif & Pixel Typography Pairing (Image 2 inspired) */}
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold uppercase tracking-tighter leading-none select-none">
              <span className="font-pixel-square">Study</span>{" "}
              <span className="font-instrument-italic text-accent italic font-light lowercase text-6xl sm:text-8xl md:text-[6.5rem] relative -top-1 sm:-top-2">
                room
              </span>
            </h1>
          </div>
          
          <div className="max-w-xs text-xs leading-relaxed opacity-60 border-l border-current pl-4">
            My notes on how software works, with diagrams, experiments, and examples you can run as you read.
          </div>
        </div>
      </section>

      {/* Main Layout Area */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <section aria-labelledby="ai-guide" className="mb-12 border-y border-current">
          <a
            href="/blogs/ai-stack/index.html"
            className="group flex items-center justify-between gap-4 py-7"
          >
            <div>
              <span className="text-xs uppercase tracking-widest opacity-70">
                Artificial intelligence / 16 chapters
              </span>
              <h2 id="ai-guide" className="my-3 text-4xl sm:text-6xl">
                <span className="font-pixel-square">The AI </span>
                <span className="font-instrument-italic italic">Stack</span>
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed">
                Follow a prompt from the chips that power a model to the apps that use it.
                Estimate memory use, train a tiny model, and trace an agent’s tool call.
              </p>
            </div>
            <ArrowUpRight aria-hidden="true" className="size-9 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </a>
          <nav aria-label="AI Stack chapters" className="flex flex-wrap gap-x-6 gap-y-3 border-t border-current py-4 text-xs">
            {["Energy", "Chips", "Infrastructure", "Models", "Applications"].map((layer, i) => (
              <a key={layer} className="hover:underline underline-offset-4" href={`/blogs/ai-stack/${layer.toLowerCase()}.html`}>
                <span className="opacity-60">0{i + 1} / </span>{layer}
              </a>
            ))}
          </nav>
        </section>
        <h2 className="mb-6 font-pixel-square text-2xl">Design notes</h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* LEFT SIDEBAR: Vertical running numbers + Dithered Flower (Subtly blended) */}
          <div className="hidden lg:block lg:col-span-2 text-left border-r border-current border-opacity-15 pr-6 py-4 space-y-10 select-none">
            <div className="font-pixel-line text-4xl font-bold tracking-widest rotate-180 writing-mode-vertical opacity-30">
              01.12.18
            </div>
            
            <div className="h-px bg-current opacity-15" />
            
            <div className="space-y-1">
              <p className="text-[9px] opacity-40 uppercase">STATUS</p>
              <p className="font-pixel-square text-[10px] text-green-500 uppercase">ACTIVE</p>
            </div>

            <div className="space-y-1">
              <p className="text-[9px] opacity-40 uppercase">ENGINE</p>
              <p className="font-pixel-grid text-[10px] uppercase">VER.2.6</p>
            </div>

            {/* Dithered Flower Image Integration (Image 4) */}
            <div className="pt-4 flex flex-col items-start gap-2">
              <span className="text-[9px] opacity-40 uppercase block">EMBLEM</span>
              <img 
                src="/35169f77d14878a39f31ec1ffac3e115.jpg" 
                className={`w-14 h-14 object-contain opacity-55 hover:opacity-100 transition-opacity duration-300 ${
                  isLightMode ? "mix-blend-multiply" : "invert opacity-70"
                }`}
                alt="Dithered Flower" 
              />
            </div>
          </div>

          {/* MAIN ARTICLES GRID - Columns 3 to 12 */}
          <div className="lg:col-span-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            {blogPosts.map((post, idx) => {
              const isFirst = idx === 0;
              return (
                <div 
                  key={post.id}
                  className={`border border-current border-opacity-15 p-6 flex flex-col justify-between transition-all duration-300 hover:border-opacity-40 group relative overflow-hidden ${
                    isFirst ? "md:col-span-2" : ""
                  }`}
                >
                  
                  <div>
                    {/* Simplified Metadata Strip (Removed brackets) */}
                    <div className="flex justify-between items-center mb-6 border-b border-current border-opacity-10 pb-3 font-mono text-[9px] opacity-50">
                      <span className="font-pixel-square uppercase tracking-wider text-accent-blue">{post.category}</span>
                      <span className="font-pixel-line">{post.date}</span>
                    </div>

                    {/* Headline and Num with Serif Pairing */}
                    <Link to={`/blogs/${post.slug}`} className="block group mb-3">
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="font-bold uppercase tracking-tight transition-colors group-hover:text-accent-blue leading-none">
                          <span className={isFirst ? "text-3xl md:text-5xl font-pixel-square" : `text-xl md:text-2xl ${post.fontClass}`}>
                            {post.titleNormal}
                          </span>
                          {" "}
                          {/* Pair with Instrument Italic Serif */}
                          <span className="font-instrument-italic text-accent italic lowercase text-2xl md:text-4xl font-normal ml-1">
                            {post.titleSerif}
                          </span>
                        </h2>
                        <span className="font-pixel-line text-sm opacity-40 select-none">/{post.num}</span>
                      </div>
                    </Link>

                    {/* Excerpt */}
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-6 font-mono leading-relaxed max-w-2xl">
                      {post.excerpt}
                    </p>

                    {/* Keywords */}
                    <div className="flex flex-wrap gap-2 mb-8">
                      {post.keywords.map((kw, i) => (
                        <span key={i} className={`text-[10px] ${kw.font} text-accent-blue opacity-85 border-b border-dashed border-accent-blue border-opacity-40`}>
                          #{kw.text.toLowerCase()}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* BOTTOM INFO PANEL: Styled as a Minimal SD Card Metadata Label (Removed brackets) */}
                  <div className="mt-auto border-t border-current border-opacity-10 pt-4 grid grid-cols-12 gap-2 items-center text-opacity-70">
                    
                    <div className="col-span-4 md:col-span-3 border-r border-current border-opacity-15 pr-2 flex flex-col justify-center select-none">
                      <div className="flex items-center gap-1 font-pixel-square text-[10px] leading-none">
                        <span>☺</span> <span>{post.capacity}</span>
                      </div>
                      <span className="text-[8px] opacity-40 uppercase tracking-widest mt-0.5">CAPACITY</span>
                    </div>

                    <div className="col-span-5 md:col-span-4 border-r border-current border-opacity-15 px-2 flex flex-col justify-center select-none">
                      <span className="font-pixel-grid text-[10px] leading-none">{post.speed}</span>
                      <span className="text-[8px] opacity-40 uppercase tracking-widest mt-0.5">SPEED</span>
                    </div>

                    <div className="col-span-3 md:col-span-5 flex justify-end items-center pl-2">
                      <Link 
                        to={`/blogs/${post.slug}`} 
                        className={`flex items-center gap-1 px-3 py-1.5 border border-current transition-colors text-[9px] font-pixel-grid ${
                          isLightMode ? "hover:bg-accent-blue hover:text-white hover:border-accent-blue" : "hover:bg-white hover:text-black"
                        }`}
                      >
                        READ <ArrowUpRight size={10} />
                      </Link>
                    </div>

                  </div>

                </div>
              );
            })}
          </div>

        </div>
      </main>

      {/* Grid Specimen Footer */}
      <footer className="border-t border-current border-opacity-15 py-12 px-4 mt-12 font-mono text-[10px] relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h4 className="font-pixel-square text-xs uppercase mb-3 text-accent font-bold">geist family</h4>
            <ul className="space-y-1 opacity-50">
              <li>GEIST SANS ☺</li>
              <li>GEIST MONO ⚡</li>
              <li>GEIST PIXEL ■</li>
            </ul>
          </div>
          <div>
            <h4 className="font-pixel-grid text-xs uppercase mb-3 text-accent-blue font-bold">characteristics</h4>
            <ul className="space-y-1 opacity-50">
              <li>480 SYSTEM GLYPHS</li>
              <li>7 STYLISTIC SETS</li>
              <li>32 SUPPORTED LANGUAGES</li>
            </ul>
          </div>
          <div>
            <h4 className="font-pixel-circle text-xs uppercase mb-3 text-accent font-bold">design & dev</h4>
            <ul className="space-y-1 opacity-50">
              <li>VERCEL // EVIL RABBIT</li>
              <li>BASEMENT.STUDIO</li>
              <li>ANDRÉS BRIGANTI</li>
            </ul>
          </div>
          <div className="flex flex-col justify-between">
            <div>
              <h4 className="font-pixel-triangle text-xs uppercase mb-3 text-accent-blue font-bold">licensing</h4>
              <p className="opacity-50">SIL OPEN FONT LICENSE v1.1</p>
            </div>
            <div className="mt-6 md:mt-0 font-pixel-line opacity-40 uppercase tracking-wider">
              © 2026 GEIST PIXEL
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default BlogsList;
