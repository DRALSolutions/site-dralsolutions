export type Project = {
  slug: string;
  name: string;
  description: string;
  /** Captura exibida na tela do notebook. */
  screen: string;
  /** TODO: trocar "#" pelo link real do case. */
  href: string;
};

export const projects: Project[] = [
  {
    slug: "orbita",
    name: "Órbita",
    description:
      "Painel de indicadores em tempo real para equipes comerciais, com relatórios automáticos e controle de metas.",
    screen: "/assets/projects/orbita.svg",
    href: "#",
  },
  {
    slug: "vertice",
    name: "Vértice",
    description:
      "Loja para distribuidores com catálogo dinâmico, pedidos recorrentes e integração direta com o ERP.",
    screen: "/assets/projects/vertice.svg",
    href: "#",
  },
  {
    slug: "pulso",
    name: "Pulso",
    description:
      "App de acompanhamento de hábitos e saúde, com metas diárias, lembretes e integração com wearables.",
    screen: "/assets/projects/pulso.svg",
    href: "#",
  },
  {
    slug: "atlas",
    name: "Atlas",
    description:
      "Roteirização e gestão de frotas com rastreamento ao vivo e painel operacional para a equipe de campo.",
    screen: "/assets/projects/atlas.svg",
    href: "#",
  },
  {
    slug: "lumen",
    name: "Lumen",
    description:
      "Presença digital com narrativa editorial, CMS headless e foco total em performance e SEO.",
    screen: "/assets/projects/lumen.svg",
    href: "#",
  },
];

/** URL fictícia mostrada na barra do navegador do notebook. */
export const projectUrl = (slug: string) => `dral.app/projetos/${slug}`;
