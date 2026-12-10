import { SECTION_IDS, anchor } from "@/lib/sections";
import { contact } from "./site";
import { services } from "./services";

export type FooterColumn = {
  title: string;
  links: { label: string; href: string }[];
};

export const footerColumns: FooterColumn[] = [
  {
    title: "Empresa",
    links: [
      { label: "Início", href: anchor(SECTION_IDS.top) },
      { label: "Serviços", href: anchor(SECTION_IDS.services) },
      { label: "Projetos", href: anchor(SECTION_IDS.projects) },
      { label: "Diferenciais", href: anchor(SECTION_IDS.differentials) },
      { label: "Sobre nós", href: anchor(SECTION_IDS.about) },
    ],
  },
  {
    title: "Soluções",
    links: services.map((s) => ({ label: s.title, href: anchor(SECTION_IDS.services) })),
  },
  {
    title: "Contato",
    links: [
      { label: "Solicitar orçamento", href: anchor(SECTION_IDS.contact) },
      { label: "E-mail", href: contact.email },
      { label: "WhatsApp", href: contact.whatsapp },
      { label: "LinkedIn", href: contact.linkedin },
    ],
  },
];
