import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import { site } from "@/data/site";
import "./globals.css";

export const metadata: Metadata = {
  title: `${site.name} — ${site.slogan}`,
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

/* Sem JS a página aparece estática (classe .no-js). Com JS, a classe vira .js
   antes da primeira pintura, para os estados iniciais das animações de entrada. */
const bootScript = "document.documentElement.classList.replace('no-js','js')";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`no-js ${fontVariables}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
