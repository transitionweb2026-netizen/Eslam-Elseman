import { Bodoni_Moda, Readex_Pro, Reem_Kufi } from "next/font/google";

/** Arabic display face — geometric Kufi for headlines. */
export const reemKufi = Reem_Kufi({
  subsets: ["arabic"],
  variable: "--font-reem",
  display: "swap",
});

/** Text face for Arabic and Latin body copy. */
export const readexPro = Readex_Pro({
  subsets: ["arabic", "latin"],
  variable: "--font-readex",
  display: "swap",
});

/** High-contrast serif echoing the logo wordmark: English display, numerals, accents. */
export const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-bodoni",
  display: "swap",
});

export const fontVariables = `${reemKufi.variable} ${readexPro.variable} ${bodoniModa.variable}`;
