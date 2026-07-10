import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Sun, Moon, ArrowLeft, Copy } from "lucide-react";

const GeistPixelBlogPost = () => {
  const [isLightMode, setIsLightMode] = useState(true);
  const [showScanlines, setShowScanlines] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  
  // Interactive Specimen States
  const [specimenText, setSpecimenText] = useState("YOU CAN JUST SHIP THINGS");
  const [activeSpecimenFont, setActiveSpecimenFont] = useState<"square" | "grid" | "circle" | "triangle" | "line">("square");
  const [activeTab, setActiveTab] = useState<"sans" | "mono" | "pixel">("pixel");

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

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const specimenFonts = [
    { name: "SQUARE", class: "font-pixel-square", key: "square" as const },
    { name: "GRID", class: "font-pixel-grid", key: "grid" as const },
    { name: "CIRCLE", class: "font-pixel-circle", key: "circle" as const },
    { name: "TRIANGLE", class: "font-pixel-triangle", key: "triangle" as const },
    { name: "LINE", class: "font-pixel-line", key: "line" as const },
  ];

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "1234567890";
  const symbols = "@#?$&*[]";

  return (
    <div className={`min-h-screen transition-colors duration-300 relative overflow-hidden paper-grain ${
      isLightMode ? "bg-[#F8F6F2] text-[#1c1d1f]" : "bg-[#101524] text-[#e3e4e6]"
    }`}>
      
      {/* Scanline Effect Overlay (Optional, defaults to false) */}
      {showScanlines && (
        <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.02] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.15)_50%)] bg-[size:100%_4px]" />
      )}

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
        .card-line-pattern {
          background-image: repeating-linear-gradient(45deg, currentColor, currentColor 1px, transparent 1px, transparent 8px);
        }
      `}</style>

      {/* Article Header Navbar */}
      <header className="border-b border-current border-opacity-15 sticky top-0 bg-opacity-70 backdrop-blur-md z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/blogs" className="flex items-center space-x-2 group">
            <span className="font-pixel-square text-lg leading-none transition-transform group-hover:-translate-x-1">←</span>
            <span className="font-pixel-grid text-xs tracking-tighter">BACK TO BLOGS</span>
          </Link>
          
          <div className="font-instrument-italic text-2xl tracking-wide select-none">
            article no. 01
          </div>

          <div className="flex items-center space-x-2">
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

      {/* Main Blog Post Content Layout */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* LEFT COLUMN: Eccentric Article Metadata styled as SD Card Label (Removed brackets, Flower added) */}
          <div className="lg:col-span-3 space-y-6">
            <div className={`border border-current border-opacity-15 p-6 space-y-5 bg-opacity-30 ${
              isLightMode ? "bg-white/40" : "bg-[#181d2a]"
            }`}>
              
              {/* Header SD Card Brand style */}
              <div className="flex justify-between items-center border-b border-current border-opacity-15 pb-3 font-bold font-pixel-square text-[10px]">
                <span>☺ MICRO SD</span>
                <span className="text-accent-blue font-bold">16GB *</span>
              </div>

              {/* SD Specs */}
              <div className="space-y-4 pt-1 font-mono">
                <div className="space-y-0.5">
                  <p className="text-[9px] opacity-40 uppercase">SPEED CLASS</p>
                  <p className="font-pixel-grid text-[10px] font-bold">CLASS 10 // 95MB/s</p>
                </div>
                
                <div className="space-y-0.5">
                  <p className="text-[9px] opacity-40 uppercase">RELEASE DATE</p>
                  <p className="font-pixel-line text-[10px] font-bold">06.02.26</p>
                </div>

                <div className="space-y-0.5">
                  <p className="text-[9px] opacity-40 uppercase">READ TIME</p>
                  <p className="font-pixel-circle text-[10px] font-bold">4 MIN READ</p>
                </div>

                <div className="space-y-0.5">
                  <p className="text-[9px] opacity-40 uppercase">CATEGORY</p>
                  <p className="font-pixel-triangle text-[10px] font-bold font-semibold uppercase">FONT SPECIMEN</p>
                </div>

                <div className="space-y-0.5">
                  <p className="text-[9px] opacity-40 uppercase">DESIGN BY</p>
                  <p className="text-[10px] font-bold font-sans">EVIL RABBIT // VERCEL</p>
                </div>
              </div>

              {/* Dithered Flower Image Integration (Image 4) */}
              <div className="pt-2 border-t border-current border-opacity-10 flex flex-col items-center">
                <img 
                  src="/35169f77d14878a39f31ec1ffac3e115.jpg" 
                  className={`w-12 h-12 object-contain opacity-55 hover:opacity-100 transition-opacity duration-300 ${
                    isLightMode ? "mix-blend-multiply" : "invert opacity-70"
                  }`}
                  alt="Dithered Flower" 
                />
              </div>

              {/* Decorative line pattern */}
              <div className="h-4 card-line-pattern opacity-10 border border-current" />
            </div>

            {/* Micro Specs card */}
            <div className="border border-current border-opacity-15 p-4 opacity-40 text-[9px] space-y-2 select-none font-mono">
              <p className="font-bold">COMPATIBILITY:</p>
              <p className="leading-relaxed">WEB, TERMINALS, AI LAYOUTS, BANNERS, EXPERIMENTAL INTERFACES, SYSTEM MOMENTS.</p>
              <p className="font-pixel-line uppercase">© 2026 GEIST PIXEL</p>
            </div>
          </div>

          {/* MAIN ARTICLE WRAPPER - Columns 4 to 12 */}
          <div className="lg:col-span-9 space-y-12">
            
            {/* Header info */}
            <div className="space-y-3 border-b border-current border-opacity-15 pb-6">
              <span className="font-pixel-line text-[9px] uppercase tracking-widest text-accent font-bold">SPECIMEN ANNOUNCEMENT //</span>
              <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter leading-none select-none">
                <span className="font-pixel-square">Introducing Geist</span>{" "}
                <span className="font-instrument-italic text-accent italic lowercase text-4xl md:text-6xl font-light ml-1 relative -top-1 md:-top-2">
                  pixel
                </span>
              </h1>
            </div>

            {/* Interactive Specimen / Visual Box (Brutalist Showcase) */}
            <section className={`border border-current border-opacity-15 p-6 md:p-8 space-y-8 bg-opacity-30 ${isLightMode ? "bg-white/40" : "bg-[#181d2a]"}`}>
              
              {/* Top Switcher (Sans vs Mono vs Pixel) */}
              <div className="flex justify-between items-center border-b pb-4 border-dashed border-current border-opacity-15">
                <span className="font-pixel-square text-[9px] tracking-wider opacity-60">LIVE SPECIMEN RENDERER</span>
                <div className={`flex border ${isLightMode ? "border-black" : "border-white"} p-0.5 rounded-full overflow-hidden text-[9px] font-mono`}>
                  <button 
                    onClick={() => setActiveTab("sans")} 
                    className={`px-3 py-1 rounded-full transition-colors ${activeTab === "sans" ? "bg-accent-blue text-white" : "hover:opacity-75"}`}
                  >
                    Geist Sans
                  </button>
                  <button 
                    onClick={() => setActiveTab("mono")} 
                    className={`px-3 py-1 rounded-full transition-colors ${activeTab === "mono" ? "bg-accent-blue text-white" : "hover:opacity-75"}`}
                  >
                    Geist Mono
                  </button>
                  <button 
                    onClick={() => setActiveTab("pixel")} 
                    className={`px-3 py-1 rounded-full transition-colors ${activeTab === "pixel" ? "bg-accent-blue text-white" : "hover:opacity-75"}`}
                  >
                    Geist Pixel
                  </button>
                </div>
              </div>

              {/* Specimen Output display */}
              <div className="py-8 flex flex-col items-center justify-center border-b border-dashed border-current border-opacity-15 relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-[0.02] dark:opacity-[0.05] bg-[radial-gradient(#808080_1px,transparent_1px)] bg-[size:12px_12px]" />
                
                {activeTab === "pixel" ? (
                  <div className="space-y-4 w-full text-center">
                    <div className={`text-4xl md:text-6xl font-bold uppercase tracking-wide leading-tight break-all ${
                      activeSpecimenFont === "square" ? "font-pixel-square" :
                      activeSpecimenFont === "grid" ? "font-pixel-grid" :
                      activeSpecimenFont === "circle" ? "font-pixel-circle" :
                      activeSpecimenFont === "triangle" ? "font-pixel-triangle" :
                      "font-pixel-line"
                    }`}>
                      {specimenText}
                    </div>
                    
                    {/* Character set in active style */}
                    <div className="pt-8 text-neutral-400 font-mono text-[9px] md:text-[10px] max-w-lg mx-auto leading-relaxed space-y-1 opacity-70">
                      <p className={
                        activeSpecimenFont === "square" ? "font-pixel-square" :
                        activeSpecimenFont === "grid" ? "font-pixel-grid" :
                        activeSpecimenFont === "circle" ? "font-pixel-circle" :
                        activeSpecimenFont === "triangle" ? "font-pixel-triangle" :
                        "font-pixel-line"
                      }>{alphabet}</p>
                      <p className={
                        activeSpecimenFont === "square" ? "font-pixel-square" :
                        activeSpecimenFont === "grid" ? "font-pixel-grid" :
                        activeSpecimenFont === "circle" ? "font-pixel-circle" :
                        activeSpecimenFont === "triangle" ? "font-pixel-triangle" :
                        "font-pixel-line"
                      }>{numbers} {symbols}</p>
                    </div>
                  </div>
                ) : activeTab === "mono" ? (
                  <div className="space-y-4 w-full text-center">
                    <div className="text-4xl md:text-6xl font-bold font-mono tracking-wide leading-tight break-all">
                      {specimenText}
                    </div>
                    <div className="pt-8 text-neutral-400 font-mono text-xs max-w-lg mx-auto leading-relaxed">
                      <p>{alphabet}</p>
                      <p>{numbers} {symbols}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 w-full text-center">
                    <div className="text-4xl md:text-6xl font-bold font-sans tracking-tight leading-tight break-all">
                      {specimenText}
                    </div>
                    <div className="pt-8 text-neutral-400 font-sans text-xs max-w-lg mx-auto leading-relaxed">
                      <p>{alphabet.toLowerCase()}</p>
                      <p>{numbers} {symbols}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Text input */}
                <div className="md:col-span-5 flex flex-col space-y-1">
                  <label className="font-mono text-[8px] opacity-40 uppercase">SPECIMEN INPUT</label>
                  <input 
                    type="text" 
                    value={specimenText}
                    onChange={(e) => setSpecimenText(e.target.value.toUpperCase().slice(0, 40))}
                    placeholder="TYPE HERE"
                    className={`px-3 py-2 text-xs border border-current ${isLightMode ? "bg-white/60" : "bg-black"} font-mono uppercase focus:outline-none`}
                  />
                </div>

                {/* Font variant buttons */}
                <div className="md:col-span-7 flex flex-col space-y-1">
                  <label className="font-mono text-[8px] opacity-40 uppercase">SELECT SPECIMEN PIXEL FAMILY</label>
                  <div className="flex flex-wrap gap-1.5">
                    {specimenFonts.map((f) => (
                      <button
                        key={f.key}
                        disabled={activeTab !== "pixel"}
                        onClick={() => setActiveSpecimenFont(f.key)}
                        className={`px-2.5 py-1 border text-[9px] font-bold transition-all ${
                          activeSpecimenFont === f.key && activeTab === "pixel"
                            ? "bg-accent text-white border-accent"
                            : (isLightMode 
                                ? "bg-white/60 hover:bg-white disabled:opacity-50" 
                                : "bg-black hover:bg-neutral-900 disabled:opacity-50")
                        } ${f.class}`}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Specimen Metrics Info Grid */}
              <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t ${isLightMode ? "border-black/10" : "border-white/10"} text-center font-mono text-[10px]`}>
                <div>
                  <p className="opacity-40 text-[8px] uppercase">GLYPHS</p>
                  <p className="font-bold font-pixel-square">480 SYSTEM</p>
                </div>
                <div>
                  <p className="opacity-40 text-[8px] uppercase">VARIANTS</p>
                  <p className="font-bold font-pixel-grid">5 DENSITIES</p>
                </div>
                <div>
                  <p className="opacity-40 text-[8px] uppercase">STYLISTIC SETS</p>
                  <p className="font-bold font-pixel-circle">7 SETS</p>
                </div>
                <div>
                  <p className="opacity-40 text-[8px] uppercase">LANGUAGES</p>
                  <p className="font-bold font-pixel-triangle">32 CODES</p>
                </div>
              </div>

            </section>

            {/* Blog Body Content */}
            <section className="font-mono text-xs md:text-sm leading-relaxed space-y-8 max-w-3xl py-4">
              
              <p className="text-base md:text-lg leading-relaxed font-sans font-medium">
                Today, we're expanding the <span className="font-pixel-square text-accent font-bold underline">Geist</span> font family with <span className="font-pixel-square text-accent font-bold">Geist Pixel</span>.
              </p>

              <p>
                Geist Pixel is a bitmap-inspired typeface built on the same foundations as <span className="font-pixel-mono">Geist Sans</span> and <span className="font-pixel-mono">Geist Mono</span>, reinterpreted through a strict pixel grid. It's precise, intentional, and unapologetically digital.
              </p>

              {/* Section: Same system, new texture */}
              <div className="pt-6 space-y-4">
                <h2 className="text-xl font-bold uppercase leading-none border-b border-current border-opacity-15 pb-2">
                  <span className="font-pixel-grid">Same system, new</span>{" "}
                  <span className="font-instrument-italic text-accent italic font-normal lowercase ml-1">
                    texture
                  </span>
                </h2>
                <p>
                  Geist Pixel isn't a novelty font. It's a system extension.
                  Just like <span className="font-pixel-mono">Geist Mono</span> was created for developers, Geist Pixel was designed with real usage in mind, not as a visual gimmick, but as a functional tool within a broader typographic system.
                </p>
                
                <p>
                  It includes five distinct variants, each exported separately:
                </p>

                {/* Display of the 5 variants in action */}
                <div className={`border ${isLightMode ? "border-black divide-y divide-black border-opacity-15 divide-opacity-15" : "border-white divide-y divide-white border-opacity-15 divide-opacity-15"} rounded overflow-hidden`}>
                  <div className="p-3 flex flex-col md:flex-row md:items-center md:justify-between hover:bg-neutral-500/5 transition-colors">
                    <span className="text-[8px] opacity-40 uppercase">Variant 01</span>
                    <span className="text-sm font-bold font-pixel-square">GEIST PIXEL SQUARE</span>
                    <span className="text-[9px] font-mono opacity-50">--font-geist-pixel-square</span>
                  </div>
                  <div className="p-3 flex flex-col md:flex-row md:items-center md:justify-between hover:bg-neutral-500/5 transition-colors">
                    <span className="text-[8px] opacity-40 uppercase">Variant 02</span>
                    <span className="text-sm font-bold font-pixel-grid">GEIST PIXEL GRID</span>
                    <span className="text-[9px] font-mono opacity-50">--font-geist-pixel-grid</span>
                  </div>
                  <div className="p-3 flex flex-col md:flex-row md:items-center md:justify-between hover:bg-neutral-500/5 transition-colors">
                    <span className="text-[8px] opacity-40 uppercase">Variant 03</span>
                    <span className="text-sm font-bold font-pixel-circle">GEIST PIXEL CIRCLE</span>
                    <span className="text-[9px] font-mono opacity-50">--font-geist-pixel-circle</span>
                  </div>
                  <div className="p-3 flex flex-col md:flex-row md:items-center md:justify-between hover:bg-neutral-500/5 transition-colors">
                    <span className="text-[8px] opacity-40 uppercase">Variant 04</span>
                    <span className="text-sm font-bold font-pixel-triangle">GEIST PIXEL TRIANGLE</span>
                    <span className="text-[9px] font-mono opacity-50">--font-geist-pixel-triangle</span>
                  </div>
                  <div className="p-3 flex flex-col md:flex-row md:items-center md:justify-between hover:bg-neutral-500/5 transition-colors">
                    <span className="text-[8px] opacity-40 uppercase">Variant 05</span>
                    <span className="text-sm font-bold font-pixel-line">GEIST PIXEL LINE</span>
                    <span className="text-[9px] font-mono opacity-50">--font-geist-pixel-line</span>
                  </div>
                </div>

                <p>
                  Every glyph is constructed on a consistent pixel grid, carefully tuned to preserve rhythm, spacing, and legibility. The result feels both nostalgic and contemporary, rooted in early screen typography, but designed for modern products that ship to real users.
                </p>

                <p>
                  This matters because pixel fonts often break in production. They don't scale properly across viewports, their metrics conflict with existing typography, or they're purely decorative. Geist Pixel was built to solve these problems, maintaining the visual texture teams want while preserving the typographic rigor products require.
                </p>

                <p>
                  It shares the same core principles as the rest of the Geist family:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li><span className="font-pixel-square text-xs font-bold mr-1">■</span> Clear structure</li>
                  <li><span className="font-pixel-grid text-xs font-bold mr-1">◆</span> Predictable metrics</li>
                  <li><span className="font-pixel-circle text-xs font-bold mr-1">●</span> Strong alignment across layouts</li>
                  <li><span className="font-pixel-triangle text-xs font-bold mr-1">▲</span> Designed to scale across platforms and use cases</li>
                </ul>
              </div>

              {/* Section: Getting started is easy */}
              <div className="pt-6 space-y-4">
                <h2 className="text-xl font-bold uppercase leading-none border-b border-current border-opacity-15 pb-2">
                  <span className="font-pixel-circle">Getting started is</span>{" "}
                  <span className="font-instrument-italic text-accent-blue italic font-normal lowercase ml-1">
                    easy
                  </span>
                </h2>
                <p>
                  Get started with Geist Pixel and start building. Install it directly:
                </p>

                {/* Code terminal for npm command */}
                <div className={`border border-current border-opacity-15 p-4 flex items-center justify-between font-mono text-xs relative group`}>
                  <span>npm i geist</span>
                  <button 
                    onClick={() => copyToClipboard("npm i geist", "npm")}
                    className="p-1 border border-transparent rounded hover:border-current transition-colors"
                    title="Copy command"
                  >
                    {copiedText === "npm" ? <span className="text-[9px] text-green-500 font-bold font-pixel-square">COPIED</span> : <Copy size={12} />}
                  </button>
                </div>

                <p>
                  Exports and CSS variables:
                </p>

                {/* CSS Variables Table */}
                <div className={`overflow-x-auto border border-current border-opacity-15 text-[9px]`}>
                  <table className="w-full text-left divide-y divide-current divide-opacity-15 font-mono">
                    <thead>
                      <tr className="bg-neutral-500/5">
                        <th className="p-3 font-bold border-r border-current border-opacity-15">EXPORT</th>
                        <th className="p-3 font-bold">CSS VARIABLE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-current divide-opacity-15">
                      <tr>
                        <td className="p-3 border-r border-current border-opacity-15 font-pixel-square font-bold">GeistPixelSquare</td>
                        <td className="p-3">--font-geist-pixel-square</td>
                      </tr>
                      <tr>
                        <td className="p-3 border-r border-current border-opacity-15 font-pixel-grid font-bold">GeistPixelGrid</td>
                        <td className="p-3">--font-geist-pixel-grid</td>
                      </tr>
                      <tr>
                        <td className="p-3 border-r border-current border-opacity-15 font-pixel-circle font-bold">GeistPixelCircle</td>
                        <td className="p-3">--font-geist-pixel-circle</td>
                      </tr>
                      <tr>
                        <td className="p-3 border-r border-current border-opacity-15 font-pixel-triangle font-bold">GeistPixelTriangle</td>
                        <td className="p-3">--font-geist-pixel-triangle</td>
                      </tr>
                      <tr>
                        <td className="p-3 border-r border-current border-opacity-15 font-pixel-line font-bold">GeistPixelLine</td>
                        <td className="p-3">--font-geist-pixel-line</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p>
                  And use it in layout.tsx, e.g. for GeistPixelSquare:
                </p>

                {/* Code Editor block */}
                <div className={`border border-current border-opacity-15 rounded overflow-hidden`}>
                  <div className={`px-4 py-2 border-b border-current border-opacity-15 flex items-center justify-between text-[9px] bg-neutral-500/5`}>
                    <span>app/layout.tsx</span>
                    <button 
                      onClick={() => copyToClipboard(`import { GeistPixelSquare } from "geist/font/pixel";\n\nexport default function RootLayout({ children }) {\n  return (\n    <html lang="en" className={GeistPixelSquare.variable}>\n      <body>{children}</body>\n    </html>\n  );\n}`, "code")}
                      className="p-1 rounded hover:bg-neutral-500/10"
                    >
                      {copiedText === "code" ? <span className="text-[9px] text-green-500 font-bold font-pixel-square">COPIED</span> : <Copy size={10} />}
                    </button>
                  </div>
                  <pre className="p-3 overflow-x-auto text-[9px] font-mono leading-relaxed bg-opacity-20">
{`import { GeistPixelSquare } from "geist/font/pixel";

export default function RootLayout({ children }) {
 return (    
   <html lang="en" className={GeistPixelSquare.variable}>
     <body>{children}</body>
    </html> 
  );
}`}
                  </pre>
                </div>
              </div>

              {/* Section: Designed for the web and for modern products */}
              <div className="pt-6 space-y-4">
                <h2 className="text-xl font-bold uppercase leading-none border-b border-current border-opacity-15 pb-2">
                  <span className="font-pixel-triangle">Designed for the web &</span>{" "}
                  <span className="font-instrument-italic text-accent italic font-normal lowercase ml-1">
                    modern products
                  </span>
                </h2>
                <p>
                  While many pixel fonts are purely expressive, Geist Pixel is meant to ship. It works in real UI contexts: banners, dashboards, experimental layouts, product moments, and systems where typography becomes part of the interface language.
                </p>
                <p>
                  Special care was put into:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Vertical metrics aligned with Geist and Geist Mono</li>
                  <li>Consistent cap height and x-height behavior</li>
                  <li>Multiple variants for different densities and use cases</li>
                  <li>Seamless mixing with the rest of the Geist family</li>
                </ul>
                <p>
                  It's designed for the web, for modern products, and for an era where interfaces are increasingly shaped by AI-driven workflows.
                </p>
              </div>

              {/* Section: Crafted on a grid, refined by hand */}
              <div className="pt-6 space-y-4">
                <h2 className="text-xl font-bold uppercase leading-none border-b border-current border-opacity-15 pb-2">
                  <span className="font-pixel-line">Crafted on a grid, refined by</span>{" "}
                  <span className="font-instrument-italic text-accent-blue italic font-normal lowercase ml-1">
                    hand
                  </span>
                </h2>
                <p>
                  Although Geist Pixel is grid-based, it wasn't generated mechanically.
                </p>
                <p>
                  Each glyph was manually refined to avoid visual noise, uneven weight distribution, and awkward diagonals. Corners, curves, and transitions were adjusted pixel by pixel to maintain clarity at small sizes and personality at larger scales. Horizontal metrics use a semi-mono approach, and letterforms take inspiration from both its Mono and Sans counterparts. Constraints weren't a limitation, they were the design tool.
                </p>
                <p>
                  Geist Pixel ships with:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li><span className="font-pixel-square text-xs font-bold mr-1">■</span> 5 variants</li>
                  <li><span className="font-pixel-grid text-xs font-bold mr-1">◆</span> 480 glyphs</li>
                  <li><span className="font-pixel-circle text-xs font-bold mr-1">●</span> 7 stylistic sets</li>
                  <li><span className="font-pixel-triangle text-xs font-bold mr-1">▲</span> 32 supported languages</li>
                </ul>
              </div>

              {/* Section: Already shaping what's next */}
              <div className="pt-6 space-y-4">
                <h2 className="text-xl font-bold uppercase leading-none border-b border-current border-opacity-15 pb-2">
                  <span className="font-pixel-square">Already shaping what's</span>{" "}
                  <span className="font-instrument-italic text-accent italic font-normal lowercase ml-1">
                    next
                  </span>
                </h2>
                <p>
                  Even before its public release, Geist Pixel has already started influencing the visual language of Vercel. Since being shared internally a few weeks ago, it's found its way into explorations, experiments, and early redesign work, shaping tone, texture, and expression across the product. In many ways, it's already part of the system.
                </p>
              </div>

              {/* Section: One family, expanding */}
              <div className="pt-6 space-y-4">
                <h2 className="text-xl font-bold uppercase leading-none border-b border-current border-opacity-15 pb-2">
                  <span className="font-pixel-grid">One family,</span>{" "}
                  <span className="font-instrument-italic text-accent-blue italic font-normal lowercase ml-1">
                    expanding
                  </span>
                </h2>
                <p>
                  With Geist, Geist Mono, and now Geist Pixel, the family spans a broader range, from highly functional UI text to expressive, system-driven display moments.
                </p>
                <p>
                  And we're not stopping here. Geist Serif is already in progress. Same system thinking. A new voice.
                </p>
                <p>
                  Download Geist Pixel and start building.
                </p>
                <p className="text-[9px] text-neutral-400 pt-8 border-t border-dashed border-current border-opacity-15">
                  None of this would have been possible without Evil Rabbit pushing us with bold, unexpected, and wildly creative ideas; and to Zahra Jabini for the coordination, technical support, and for making sure all the pieces actually came together. This was a true team effort, and I'm incredibly grateful to have built this with all of you.
                </p>
              </div>

            </section>

          </div>
        </div>
      </main>

      {/* Grid Specimen Footer */}
      <footer className="border-t border-current border-opacity-15 py-12 px-4 mt-12 font-mono text-[10px] relative">
        <div className="absolute top-0 inset-x-0 h-1 card-line-pattern opacity-10" />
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
              <li>32 COMPATIBLE LANGUAGES</li>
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

export default GeistPixelBlogPost;
