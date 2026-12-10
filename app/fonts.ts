import { Archivo, Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";

/* Fontes self-hosted via next/font. Cada uma expõe uma variável CSS,
   mapeada para os tokens --f-* em app/globals.css. */

/** Wordmark "DRAL" (hero e rodapé): Archivo expandida (wdth 125), peso 900. */
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

/** Títulos editoriais. */
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
});

/** Texto corrido. */
export const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

/** Rótulos, numeração e detalhes técnicos. */
export const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
});

export const fontVariables = [archivo, bricolage, geist, geistMono]
  .map((font) => font.variable)
  .join(" ");
