/** Âncoras das seções (usadas nos links e nas animações que atravessam seções). */
export const SECTION_IDS = {
  top: "topo",
  services: "solucoes",
  projects: "projetos",
  differentials: "diferenciais",
  about: "sobre",
  contact: "contato",
} as const;

export const anchor = (id: (typeof SECTION_IDS)[keyof typeof SECTION_IDS]) => `#${id}`;
