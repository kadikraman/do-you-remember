// Remember? design tokens. Generated from the design canvas.
// Glyph font: JetBrains Mono NL (no ligatures), weight 800. Numbers: weight 700.

export const brand = { navy: "#161A2E", lime: "#C8F542" } as const;

export const colors = {
  light: {
    "bg": "#F2F2F7",
    "surface": "#FFFFFF",
    "label": "#000000",
    "label2": "#636366",
    "separator": "#E5E5EA",
    "tileBack": "#1B2040",
    "tileBackLip": "#0B0E1F",
    "tileBackDots": "rgba(200,245,66,0.42)",
    "tileFace": "#FFFFFF",
    "tileFaceLip": "#C9CCD6",
    "tileRing": "#161A2E",
    "badgeBg": "#161A2E",
    "badgeFg": "#C8F542",
    "miss": "#D92D3A",
    "slotEmpty": "#C7C7CC",
    "buttonPrimaryBg": "#161A2E",
    "buttonPrimaryFg": "#C8F542",
    "buttonSecondaryBg": "#FFFFFF",
    "buttonSecondaryFg": "#161A2E",
    "buttonSecondaryBorder": "#D1D1D6",
    "pillNewBestBg": "#C8F542",
    "pillNewBestFg": "#161A2E"
},
  dark: {
    "bg": "#000000",
    "surface": "#1C1C1E",
    "label": "#FFFFFF",
    "label2": "#98989F",
    "separator": "#38383A",
    "tileBack": "#2A3163",
    "tileBackLip": "#151936",
    "tileBackDots": "rgba(200,245,66,0.55)",
    "tileFace": "#2C2C33",
    "tileFaceLip": "#111114",
    "tileRing": "#C8F542",
    "badgeBg": "#C8F542",
    "badgeFg": "#161A2E",
    "miss": "#FF6B6B",
    "slotEmpty": "#48484A",
    "buttonPrimaryBg": "#C8F542",
    "buttonPrimaryFg": "#161A2E",
    "buttonSecondaryBg": "#1C1C1E",
    "buttonSecondaryFg": "#FFFFFF",
    "buttonSecondaryBorder": "#3A3A3C",
    "pillNewBestBg": "#C8F542",
    "pillNewBestFg": "#161A2E"
},
} as const;

export type Scheme = "light" | "dark";
export type Palette = Record<keyof typeof colors.light, string>;

export function palette(scheme: Scheme): Palette {
  return colors[scheme];
}

export type MarkShape = "circle" | "square" | "triangle" | "diamond" | "hexagon" | "star" | "plus";

export interface GlyphStyle {
  glyph: string;
  name: string;
  mark: { shape: MarkShape; fill: "solid" | "hollow" };
  light: { ink: string; tint: string };
  dark: { ink: string; tint: string };
  /** font size as a fraction of the tile size */
  scale: number;
  /** extra letter spacing in em */
  tracking: number;
  /** vertical nudge in em, negative is up */
  nudge: number;
}

export const glyphs: GlyphStyle[] = [
  { glyph: "{}", name: "Object / block", mark: { shape: "circle", fill: "solid" }, light: { ink: "#B6303E", tint: "#FFE6E5" }, dark: { ink: "#FFB4B3", tint: "#542526" }, scale: 0.4, tracking: 0, nudge: 0 },
  { glyph: "</>", name: "JSX / HTML tag", mark: { shape: "circle", fill: "hollow" }, light: { ink: "#057176", tint: "#D3F4F6" }, dark: { ink: "#3FE4EC", tint: "#003E41" }, scale: 0.34, tracking: 0, nudge: 0 },
  { glyph: "=>", name: "Arrow function", mark: { shape: "diamond", fill: "solid" }, light: { ink: "#7A6804", tint: "#F3EDD3" }, dark: { ink: "#E2CB5F", tint: "#3F3500" }, scale: 0.42, tracking: 0, nudge: 0.03 },
  { glyph: "&&", name: "Logical AND", mark: { shape: "diamond", fill: "hollow" }, light: { ink: "#5458C8", tint: "#E8ECFE" }, dark: { ink: "#BDC7FE", tint: "#2D3159" }, scale: 0.4, tracking: 0, nudge: 0 },
  { glyph: "===", name: "Strict equality", mark: { shape: "star", fill: "solid" }, light: { ink: "#027830", tint: "#DEF4E0" }, dark: { ink: "#8CE29B", tint: "#173F20" }, scale: 0.34, tracking: 0, nudge: 0.03 },
  { glyph: "#!", name: "Shebang", mark: { shape: "star", fill: "hollow" }, light: { ink: "#9B3B98", tint: "#FBE5F9" }, dark: { ink: "#F9ABF5", tint: "#492747" }, scale: 0.42, tracking: 0, nudge: 0 },
  { glyph: "[]", name: "Array", mark: { shape: "square", fill: "solid" }, light: { ink: "#AA4602", tint: "#FFE7DD" }, dark: { ink: "#FFB897", tint: "#522813" }, scale: 0.42, tracking: 0, nudge: 0 },
  { glyph: "$_", name: "Shell prompt", mark: { shape: "square", fill: "hollow" }, light: { ink: "#056E8C", tint: "#D5F2FF" }, dark: { ink: "#7AD9FE", tint: "#023B4D" }, scale: 0.4, tracking: 0, nudge: 0 },
  { glyph: "//", name: "Comment", mark: { shape: "hexagon", fill: "solid" }, light: { ink: "#576E01", tint: "#E8F1D8" }, dark: { ink: "#BBD875", tint: "#2F3B0C" }, scale: 0.4, tracking: 0, nudge: 0 },
  { glyph: "??", name: "Nullish coalescing", mark: { shape: "hexagon", fill: "hollow" }, light: { ink: "#7E49B8", tint: "#F1E8FF" }, dark: { ink: "#D7BCFF", tint: "#3D2C53" }, scale: 0.42, tracking: 0, nudge: 0 },
  { glyph: "++", name: "Increment", mark: { shape: "triangle", fill: "solid" }, light: { ink: "#905C05", tint: "#FCEAD4" }, dark: { ink: "#FFBC66", tint: "#4B2E01" }, scale: 0.44, tracking: 0, nudge: 0.03 },
  { glyph: "**", name: "Exponent", mark: { shape: "triangle", fill: "hollow" }, light: { ink: "#026ABC", tint: "#E0EFFF" }, dark: { ink: "#A3CFFF", tint: "#173758" }, scale: 0.46, tracking: 0, nudge: 0.01 },
  { glyph: "!=", name: "Not equal", mark: { shape: "plus", fill: "solid" }, light: { ink: "#04745F", tint: "#D6F5EB" }, dark: { ink: "#5BE6C5", tint: "#013F33" }, scale: 0.42, tracking: 0, nudge: 0 },
  { glyph: "::", name: "Scope", mark: { shape: "plus", fill: "hollow" }, light: { ink: "#AE316F", tint: "#FFE5EE" }, dark: { ink: "#FFAFCF", tint: "#502538" }, scale: 0.48, tracking: 0.1, nudge: -0.085 },
];

export const layout = {
  margin: (screenWidth: number) => (screenWidth < 390 ? 16 : 20),
  gap: (tile: number) => (tile < 80 ? 8 : 10),
  columns: { easy: 3, medium: 4, hard: 4 }, // portrait; landscape and web: easy 4
  radius: (tile: number) => Math.round(tile * 0.2),
  lip: (tile: number) => Math.max(3, Math.round(tile * 0.04)),
  markSize: (tile: number) => Math.max(9, tile * 0.13),
  markInset: (tile: number) => tile * 0.085,
  badgeSize: (tile: number) => Math.max(18, Math.round(tile * 0.21)),
  badgeInset: (tile: number) => Math.round(tile * 0.06),
  ringWidth: 3,
  gridBottomInset: 12, // above the bottom safe area
  glyphLineHeight: 1.32, // x font size
} as const;

export const motion = {
  flipMs: 300,
  flipEasing: [0.2, 0.8, 0.2, 1] as const,
  perspective: 900,
  mismatchHoldMs: 800, // from the end of the second flip
  shakeMs: 240,
  shakeX: [0, -6, 6, -4, 4, 0],
  matchSinkMs: 120,
  matchTintMs: 150,
  badgeSpring: { damping: 14, stiffness: 260 },
  reduceMotionFadeMs: 150,
} as const;
