import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sliders, Check, Copy } from "lucide-react";

export default function PixelSandbox() {
  const [inputText, setInputText] = useState("GEIST PIXEL");
  const [activeVariant, setActiveVariant] = useState<"square" | "grid" | "circle" | "triangle" | "line">("square");
  const [fontSize, setFontSize] = useState(64);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [themeColor, setThemeColor] = useState<string>("hsl(120, 100%, 50%)"); // neon green default
  const [glowIntensity, setGlowIntensity] = useState(15);
  const [showGrid, setShowGrid] = useState(true);
  const [copiedText, setCopiedText] = useState(false);

  const variants = [
    { id: "square", name: "Square", cssClass: "font-pixel-square", varName: "--font-geist-pixel-square" },
    { id: "grid", name: "Grid", cssClass: "font-pixel-grid", varName: "--font-geist-pixel-grid" },
    { id: "circle", name: "Circle", cssClass: "font-pixel-circle", varName: "--font-geist-pixel-circle" },
    { id: "triangle", name: "Triangle", cssClass: "font-pixel-triangle", varName: "--font-geist-pixel-triangle" },
    { id: "line", name: "Line", cssClass: "font-pixel-line", varName: "--font-geist-pixel-line" },
  ];

  const colors = [
    { name: "Lime Glow", hsl: "hsl(120, 100%, 50%)" },
    { name: "Cyber Cyan", hsl: "hsl(180, 100%, 50%)" },
    { name: "Electric Purple", hsl: "hsl(280, 100%, 60%)" },
    { name: "Prism White", hsl: "hsl(0, 0%, 98%)" },
    { name: "Sol Orange", hsl: "hsl(30, 100%, 50%)" },
  ];

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#?&%✦+=/*".split("");

  const handleCopyCode = () => {
    const activeObj = variants.find((v) => v.id === activeVariant);
    const code = `import { GeistPixel${activeObj?.name} } from "geist/font/pixel";\n\n// Usage in Tailwind:\n<div className="${activeObj?.cssClass}">\n  ${inputText}\n</div>`;
    
    navigator.clipboard.writeText(code);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <section id="sandbox" className="relative bg-black py-24 px-6 overflow-hidden border-t border-b border-white/10">
      {/* Grid Pattern Background */}
      {showGrid && (
        <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
          <div 
            className="w-full h-full" 
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)
              `,
              backgroundSize: "40px 40px"
            }}
          />
        </div>
      )}

      {/* Decorative vertical lines and pixel dots (Vercel Style) */}
      <div className="absolute top-0 left-12 w-px h-full bg-gradient-to-b from-white/10 via-white/5 to-transparent pointer-events-none z-0" />
      <div className="absolute top-0 right-12 w-px h-full bg-gradient-to-b from-white/10 via-white/5 to-transparent pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: themeColor }} />
            <span className="font-geist-mono text-sm tracking-[0.2em] uppercase text-muted-foreground">
              Interactive Typography Lab
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-pixel-square text-white tracking-tight uppercase max-w-4xl">
            Geist Pixel <span style={{ color: themeColor, textShadow: `0 0 ${glowIntensity}px ${themeColor}55` }}>Family</span>
          </h2>
          <p className="mt-4 text-muted-foreground font-geist-sans max-w-2xl text-base md:text-lg">
            Vercel's latest bitmap-inspired extension reinterpreted through strict grids. Explore the physics of all 5 pixel variants.
          </p>
        </div>

        {/* SECTION 1: VERCEL POSTER INSPIRATIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          
          {/* Poster 1: "YOU CAN JUST SHIP THINGS" */}
          <div className="relative aspect-[3/4] bg-[#030303] border border-white/10 rounded-xl overflow-hidden p-8 flex flex-col justify-between group hover:border-white/20 transition-all duration-500">
            <div className="flex justify-between items-start">
              <span className="font-geist-mono text-xs text-white/40 tracking-wider">GEIST PIXEL / CIRCLE</span>
              <span className="font-geist-mono text-xs text-white/40">© 2026</span>
            </div>
            
            <div className="flex flex-col items-center justify-center flex-grow py-6">
              <div className="w-full text-center leading-[1.1] font-pixel-circle select-none text-white tracking-tight text-3xl sm:text-4xl xl:text-5xl uppercase">
                {["YOU", "CAN", "JUST", "SHIP", "THINGS"].map((word, wordIdx) => (
                  <div key={wordIdx} className="overflow-hidden py-1">
                    <motion.div 
                      className="inline-block cursor-default"
                      whileHover={{ scale: 1.15, color: "hsl(180, 100%, 50%)" }}
                      transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                      {word}
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-end border-t border-white/5 pt-4">
              <span className="font-geist-mono text-xs text-accent">01 / VARIANT</span>
              <span className="font-pixel-square text-lg text-white">⮞</span>
            </div>
          </div>

          {/* Poster 2: "WHAT WILL YOU SHIP NEXT?" */}
          <div className="relative aspect-[3/4] bg-[#030303] border border-white/10 rounded-xl overflow-hidden p-8 flex flex-col justify-between group hover:border-white/20 transition-all duration-500">
            <div className="flex justify-between items-start">
              <span className="font-geist-mono text-xs text-white/40 tracking-wider">GEIST PIXEL / LINE</span>
              <span className="font-geist-mono text-xs text-white/40">VERCEL.COM</span>
            </div>

            {/* Dashed grid and marquee in the center */}
            <div className="flex flex-col justify-center items-center flex-grow relative w-full overflow-hidden">
              <div className="absolute w-full h-[1px] border-b border-dashed border-white/20" />
              <div className="w-full py-4 bg-black/40 backdrop-blur-sm z-10 flex flex-col items-center overflow-hidden">
                <div className="whitespace-nowrap font-pixel-line text-white text-3xl md:text-4xl tracking-widest animate-marquee uppercase">
                  WHAT WILL YOU SHIP NEXT? &nbsp;&nbsp;✦&nbsp;&nbsp; WHAT WILL YOU SHIP NEXT? &nbsp;&nbsp;✦&nbsp;&nbsp;
                </div>
              </div>
            </div>

            <div className="flex justify-between items-end border-t border-white/5 pt-4">
              <span className="font-geist-mono text-xs text-accent">02 / TEXTURE</span>
              <span className="font-geist-mono text-xs text-white/50">HORIZONTAL GRID</span>
            </div>
          </div>

          {/* Poster 3: MATRIX GLYPH AT */}
          <div className="relative aspect-[3/4] bg-[#030303] border border-white/10 rounded-xl overflow-hidden p-8 flex flex-col justify-between group hover:border-white/20 transition-all duration-500">
            <div className="flex justify-between items-start">
              <span className="font-geist-mono text-xs text-white/40 tracking-wider">GEIST PIXEL / SQUARE</span>
              <span className="font-geist-mono text-xs text-white/40">GLYPH AT [at]</span>
            </div>

            {/* Giant @ symbol with background matrix stripes */}
            <div className="flex-grow flex items-center justify-center relative">
              {/* Background stripes */}
              <div className="absolute inset-0 flex justify-around opacity-15">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="w-[1px] h-full bg-white" />
                ))}
              </div>

              <motion.div 
                className="font-pixel-square text-9xl md:text-[10rem] text-white z-10 cursor-pointer"
                animate={{ 
                  textShadow: ["0 0 10px rgba(255,255,255,0.2)", "0 0 30px rgba(255,255,255,0.6)", "0 0 10px rgba(255,255,255,0.2)"] 
                }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                @
              </motion.div>
            </div>

            <div className="flex justify-between items-end border-t border-white/5 pt-4">
              <span className="font-geist-mono text-xs text-accent">03 / GLYPH</span>
              <span className="font-geist-mono text-xs text-white/50">480 GLYPHS TOTAL</span>
            </div>
          </div>

        </div>

        {/* SECTION 2: INTERACTIVE PLAYGROUND */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border border-white/10 rounded-2xl bg-[#030303]/60 backdrop-blur-md overflow-hidden mb-16">
          
          {/* Main Visualizer Area (8 Cols) */}
          <div className="lg:col-span-8 p-8 md:p-12 flex flex-col justify-between min-h-[450px] border-b lg:border-b-0 lg:border-r border-white/10 relative">
            
            {/* Design guides */}
            <div className="absolute top-4 left-4 right-4 flex justify-between pointer-events-none">
              <span className="font-geist-mono text-[10px] text-white/20">W_1440px</span>
              <span className="font-geist-mono text-[10px] text-white/20">GRID_ALIGN</span>
            </div>
            
            {/* Visualizer output */}
            <div className="flex-grow flex items-center justify-center py-10 w-full overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeVariant}-${inputText}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className={`text-center break-words select-all font-medium transition-all max-w-full`}
                  style={{
                    fontFamily: activeVariant === "square" ? "Geist Pixel Square" :
                                activeVariant === "grid" ? "Geist Pixel Grid" :
                                activeVariant === "circle" ? "Geist Pixel Circle" :
                                activeVariant === "triangle" ? "Geist Pixel Triangle" :
                                "Geist Pixel Line",
                    fontSize: `${fontSize}px`,
                    letterSpacing: `${letterSpacing}px`,
                    color: themeColor,
                    textShadow: `0 0 ${glowIntensity}px ${themeColor}aa`,
                    lineHeight: 1.1
                  }}
                >
                  {inputText || "TYPE TEXT"}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Sandbox footer: active font details */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-t border-white/5 pt-6">
              <div className="flex flex-col">
                <span className="font-geist-mono text-[10px] text-white/40 uppercase">active style variable</span>
                <span className="font-geist-mono text-sm text-white font-semibold">
                  {variants.find((v) => v.id === activeVariant)?.varName}
                </span>
              </div>
              <button 
                onClick={handleCopyCode}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white font-geist-mono text-xs transition-all"
              >
                {copiedText ? (
                  <>
                    <Check size={14} className="text-green-400" /> Copied Setup Code
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copy Font Integration Code
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Control Settings Area (4 Cols) */}
          <div className="lg:col-span-4 p-8 flex flex-col justify-between bg-black/40">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Sliders size={16} className="text-white/60" />
                <h3 className="font-geist-mono text-sm font-semibold uppercase text-white">Controls</h3>
              </div>

              {/* Text Input */}
              <div className="mb-6">
                <label className="block font-geist-mono text-[10px] uppercase text-white/40 mb-2">Input Text</label>
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value.substring(0, 30))}
                  maxLength={30}
                  className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-white font-geist-sans text-sm focus:outline-none focus:border-white/30"
                />
              </div>

              {/* Variant selection */}
              <div className="mb-6">
                <label className="block font-geist-mono text-[10px] uppercase text-white/40 mb-2">Variant Style</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setActiveVariant(v.id as any)}
                      className={`py-2 px-3 text-left rounded-lg font-geist-mono text-xs border transition-all ${
                        activeVariant === v.id 
                          ? "bg-white text-black border-white" 
                          : "bg-white/5 text-white/60 border-white/5 hover:border-white/10 hover:text-white"
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size Slider */}
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <label className="font-geist-mono text-[10px] uppercase text-white/40">Font Size</label>
                  <span className="font-geist-mono text-xs text-white">{fontSize}px</span>
                </div>
                <input 
                  type="range" 
                  min="24" 
                  max="120" 
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                />
              </div>

              {/* Letter Spacing Slider */}
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <label className="font-geist-mono text-[10px] uppercase text-white/40">Letter Spacing</label>
                  <span className="font-geist-mono text-xs text-white">{letterSpacing}px</span>
                </div>
                <input 
                  type="range" 
                  min="-6" 
                  max="12" 
                  value={letterSpacing}
                  onChange={(e) => setLetterSpacing(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                />
              </div>

              {/* Glow Intensity */}
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <label className="font-geist-mono text-[10px] uppercase text-white/40">Glow Intensity</label>
                  <span className="font-geist-mono text-xs text-white">{glowIntensity}px</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="35" 
                  value={glowIntensity}
                  onChange={(e) => setGlowIntensity(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                />
              </div>

              {/* Theme Color Selector */}
              <div className="mb-6">
                <label className="block font-geist-mono text-[10px] uppercase text-white/40 mb-2">Glow HSL Theme</label>
                <div className="flex gap-2">
                  {colors.map((c, i) => (
                    <button
                      key={i}
                      onClick={() => setThemeColor(c.hsl)}
                      title={c.name}
                      className="w-6 h-6 rounded-full border border-white/20 transition-all hover:scale-110"
                      style={{ 
                        backgroundColor: c.hsl,
                        boxShadow: themeColor === c.hsl ? `0 0 10px ${c.hsl}` : "none",
                        transform: themeColor === c.hsl ? "scale(1.15)" : "none"
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Utility Toggles */}
            <div className="border-t border-white/10 pt-4 mt-4 flex items-center justify-between">
              <span className="font-geist-mono text-xs text-white/50">Grid Overlay</span>
              <button 
                onClick={() => setShowGrid(!showGrid)}
                className={`px-3 py-1 rounded-full text-xs font-geist-mono border transition-all ${
                  showGrid ? "bg-white/10 text-white border-white/25" : "bg-transparent text-white/40 border-white/10"
                }`}
              >
                {showGrid ? "Enabled" : "Disabled"}
              </button>
            </div>
          </div>

        </div>

        {/* SECTION 3: GLYPH MATRIX EXPLORER */}
        <div className="border border-white/10 rounded-2xl bg-[#030303]/40 p-8">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
            <div>
              <h3 className="font-geist-mono text-sm font-semibold uppercase text-white">Glyph Library</h3>
              <p className="font-geist-sans text-xs text-white/50 mt-1">Hover over character elements to preview pixel layouts</p>
            </div>
            
            {/* Show total count */}
            <div className="flex gap-4 font-geist-mono text-xs text-white/40">
              <div>GLYPHS: <span className="text-white">480</span></div>
              <div>STYL_SETS: <span className="text-white">7</span></div>
              <div>LANGS: <span className="text-white">32</span></div>
            </div>
          </div>

          {/* Glyph Grid */}
          <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-3">
            {alphabet.map((char, index) => (
              <motion.div
                key={index}
                className="aspect-square bg-white/[0.02] border border-white/5 rounded-lg flex items-center justify-center cursor-default hover:bg-white/[0.06] hover:border-white/20 transition-all group"
                whileHover={{ scale: 1.08 }}
              >
                <span 
                  className={`text-xl font-medium text-white/70 group-hover:text-white transition-all`}
                  style={{
                    fontFamily: activeVariant === "square" ? "Geist Pixel Square" :
                                activeVariant === "grid" ? "Geist Pixel Grid" :
                                activeVariant === "circle" ? "Geist Pixel Circle" :
                                activeVariant === "triangle" ? "Geist Pixel Triangle" :
                                "Geist Pixel Line",
                    textShadow: `0 0 4px ${themeColor}11`
                  }}
                >
                  {char}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
