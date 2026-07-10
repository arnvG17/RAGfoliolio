# Typographic Specimen Blog Design System

This document outlines the core layout structures, colors, typography, effects, and patterns established for the Blog portion of the portfolio. This system can be used to construct new pages (like articles, logs, search indices, or interactive showcases) while maintaining perfect visual continuity.

---

## 1. Color Palette

The blog utilizes a dual-mode warm off-white and dark blue-grey canvas accented by two contrasting pastel highlights.

### Canvas & Surfaces
| Token / Mode | Light Mode | Dark Mode | Description |
| :--- | :--- | :--- | :--- |
| **Page Background** | `#F8F6F2` | `#101524` | Warm cream off-white / Deep slate blue-grey |
| **Primary Text** | `#1c1d1f` | `#e3e4e6` | High-contrast charcoal / Low-glare light silver |
| **Component Cards** | `rgba(255, 255, 255, 0.4)` | `#181d2a` | Translucent glass paper / Dark solid blue-grey |
| **Borders & Rules** | `border-current opacity-15` | `border-current opacity-15` | Single-pixel borders mirroring text color |

### Highlights
* **Primary Highlight (Coral Red)**: `rgba(254, 111, 105)` | HSL: `2 99% 70%` (`--accent`)
  * *Usage*: Italic serif highlights, main header accent terms, active font specimens.
* **Secondary Highlight (Steel Blue)**: `rgba(107, 166, 194)` | HSL: `199 42% 59%` (`--accent-blue`)
  * *Usage*: Category badges, tags, card brands, hover links, secondary headers.

---

## 2. Typography

The design revolves around a strict typographic pairing of brutalist pixel grids, high-contrast monospace code blocks, and fluid, classic italic serifs.

### Type Pairing Rules
1. **Instrument Serif Italic**:
   * *Rule*: Always lowercase, italic, light weight, and set in the primary or secondary highlight color.
   * *Role*: Softens the rigid pixel grids and adds editorial flair.
   * *Example*: `introducing geist <span className="font-instrument-italic text-accent italic">pixel</span>`
2. **Geist Pixel Family**:
   * Five distinct density variants used for headings, specs, labels, and numbers:
     * **Square**: `Geist Pixel Square` (`font-pixel-square`)
     * **Grid**: `Geist Pixel Grid` (`font-pixel-grid`)
     * **Circle**: `Geist Pixel Circle` (`font-pixel-circle`)
     * **Triangle**: `Geist Pixel Triangle` (`font-pixel-triangle`)
     * **Line**: `Geist Pixel Line` (`font-pixel-line`)

---

## 3. Visual Effects & Texture overlays

To make pages look organic and premium rather than clinical, the following overlays are applied globally to the page container:

### Paper Grain Overlay
An SVG-based fractal noise filter overlay that creates a textured, tactile physical paper feel.
```css
.paper-grain::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 10;
  pointer-events: none;
  opacity: 0.06; /* 0.04 in Dark Mode */
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
}
```

### CRT Scanline Effect (Toggleable)
An optional retro-electronic feel that overlays horizontal line gaps.
```html
<div className="pointer-events-none fixed inset-0 z-50 opacity-[0.02] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.15)_50%)] bg-[size:100%_4px]" />
```

### Brutalist Emblem Integration
Dithered, high-contrast imagery (`/35169f77d14878a39f31ec1ffac3e115.jpg`) blended with the page background:
* **Light Mode**: `mix-blend-multiply opacity-55`
* **Dark Mode**: `invert opacity-70`

---

## 4. UI Layout Patterns

New pages should adopt these specific architectural containers:

### A. The "SD Card" Metadata Card
A rigid border layout mimicking a micro SD card wrapper for presenting tags or metrics.
```tsx
<div className="border border-current border-opacity-15 p-6 space-y-5 bg-opacity-30 bg-white/40">
  <div className="flex justify-between items-center border-b border-current border-opacity-15 pb-3 font-bold font-pixel-square text-[10px]">
    <span>☺ MICRO SD</span>
    <span className="text-accent-blue font-bold">16GB *</span>
  </div>
  {/* Specs list goes here */}
</div>
```

### B. Vertical Run Indicators
Running identifiers placed vertically using writing modes.
```css
.writing-mode-vertical {
  writing-mode: vertical-rl;
  text-orientation: mixed;
}
```
*Example:* `<div className="font-pixel-line text-4xl font-bold rotate-180 writing-mode-vertical opacity-30">01.12.18</div>`

### C. Brutalist Rule Dividers
Use dashed border-bottom properties to split sections cleanly:
`border-b border-dashed border-current border-opacity-15 pb-4`
