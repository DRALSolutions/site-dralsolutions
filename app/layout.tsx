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

/* Roda no <head>, antes da primeira pintura:
   1. Sem JS a página aparece estática (classe .no-js). Com JS, a classe vira .js,
      para os estados iniciais das animações de entrada.
   2. Ao atualizar, a página sempre volta para o começo: desliga a restauração de
      scroll do navegador e tira a âncora (#…) da URL, que faria o navegador pular
      para a seção. Assim a coreografia da Hero sempre começa do zero. */
const bootScript = [
  "document.documentElement.classList.replace('no-js','js');",
  "if('scrollRestoration' in history)history.scrollRestoration='manual';",
  "if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);",
  "window.scrollTo(0,0);",
  "addEventListener('beforeunload',function(){window.scrollTo(0,0)});",
].join("");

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
