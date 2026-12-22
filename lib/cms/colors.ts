/** Brand colours: derived tones and contrast protection. */

type Rgb = [number, number, number];

export const defaultColors = { primary: "#d09a15", secondary: "#fff384" };
const INK = "#15120d";
const IVORY = "#fbf8ee";

const parse = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const format = (rgb: Rgb) => `#${rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
const mix = (a: string, b: string, amount: number) => {
  const from = parse(a);
  const to = parse(b);
  return format(from.map((v, i) => v + (to[i] - v) * amount) as Rgb);
};

function luminance(hex: string) {
  const [r, g, b] = parse(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

export const isHexColor = (value: unknown): value is string => typeof value === "string" && /^#[0-9a-f]{6}$/.test(value);

/**
 * Dark text sits on both brand colours, and both are used as text on charcoal,
 * so each needs enough contrast with the charcoal.
 */
export const minimumContrast = { primary: 5, secondary: 9 } as const;
export const colorProblem = (role: keyof typeof minimumContrast, value: string) =>
  contrast(value, INK) < minimumContrast[role] ? "contrast" : null;

/**
 * Tones of the 3D edges and gradients in app/*.css, by their original value
 * (var(--shade-e2b233, #e2b233)): mixed from the brand colours when these change.
 */
const shades: Record<string, [from: "p" | "s", to: "p" | "s" | "w" | "i", amount: number]> = {
  "fff7b8": ["s", "w", 0.45],
  "e9c95a": ["p", "s", 0.5],
  "9a6f0d": ["p", "i", 0.3],
  "5f4407": ["p", "i", 0.6],
  "e2b233": ["p", "s", 0.28],
  "a87a0f": ["p", "i", 0.22],
  "f6dc6f": ["p", "s", 0.75],
  "c8951c": ["p", "i", 0.05],
  "fffde0": ["s", "w", 0.75],
  "f3e272": ["s", "p", 0.15],
  "a88f1e": ["s", "i", 0.42],
  "75620f": ["s", "i", 0.62],
  "e6d14e": ["s", "p", 0.3],
  "bfa52a": ["s", "i", 0.3],
  "f6e76f": ["s", "p", 0.1],
  "cdb233": ["s", "i", 0.24],
  "fffbd0": ["s", "w", 0.6],
  "7d5a0a": ["p", "i", 0.42],
  "dfae2e": ["p", "s", 0.25],
  "f1d667": ["p", "s", 0.7],
  "e6bd45": ["p", "s", 0.42],
};

/** CSS variables for changed colours; null while the original palette is in use. */
export function colorVariables(primary: string, secondary: string): Record<string, string> | null {
  if (primary === defaultColors.primary && secondary === defaultColors.secondary) return null;
  if (![primary, secondary].every(isHexColor) || colorProblem("primary", primary) || colorProblem("secondary", secondary)) return null;
  // The deep tone is text on ivory and bone: darken it until it is readable there.
  let deep = primary;
  for (let i = 1; i <= 20 && contrast(deep, IVORY) < 5; i++) deep = mix(primary, INK, i * 0.05);
  const tones = { p: primary, s: secondary, w: "#ffffff", i: INK };
  return {
    ...Object.fromEntries(Object.entries(shades).map(([hex, [from, to, amount]]) => [`--shade-${hex}`, mix(tones[from], tones[to], amount)])),
    "--color-gold": primary,
    "--color-gold-deep": deep,
    "--color-gold-soft": mix(primary, secondary, 0.45),
    "--color-lemon": secondary,
    "--color-lemon-pale": mix(secondary, "#ffffff", 0.62),
  };
}
