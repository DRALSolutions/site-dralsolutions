import { SECTION_IDS, anchor } from "@/lib/sections";

export const site = {
  name: "DRALSolutions",
  slogan: "Do Rascunho ao Lançamento",
  description:
    "DRALSolutions é um estúdio de tecnologia que projeta e desenvolve sistemas, plataformas e produtos digitais sob medida — do rascunho ao lançamento.",
  copyrightYear: 2026,
} as const;

/* TODO: preencher com os contatos reais da empresa (hoje apontam para "#"). */
export const contact = {
  /** Botão "Solicitar um orçamento" (WhatsApp, e-mail ou página de orçamento). */
  quote: "#",
  email: "#", // ex.: "mailto:contato@dralsolutions.com"
  whatsapp: "#", // ex.: "https://wa.me/55XXXXXXXXXXX"
  linkedin: "#",
} as const;

export type Contact = typeof contact;

/* TODO: criar as páginas de Política de Privacidade e Termos de Uso. */
export const legalLinks = [
  { label: "Política de Privacidade", href: "#" },
  { label: "Termos de Uso", href: "#" },
] as const;

export type NavLink = { label: string; href: string };

/* No export original "Processo" e "Estúdio" apontavam para âncoras que não
   existem (#processo, #estudio). Aqui levam às seções equivalentes. */
export const mainNav: NavLink[] = [
  { label: "Soluções", href: anchor(SECTION_IDS.services) },
  { label: "Processo", href: anchor(SECTION_IDS.differentials) },
  { label: "Projetos", href: anchor(SECTION_IDS.projects) },
  { label: "Estúdio", href: anchor(SECTION_IDS.about) },
];
