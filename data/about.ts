export type Founder = { name: string; role: string; photo: string };
export type Pillar = { label: string; text: string };

/* TODO: trocar fotos (public/assets/founders/), nomes e cargos reais. */
export const founders: Founder[] = [
  { name: "Nome do Fundador", role: "Cofundador · CEO", photo: "/assets/founders/fundador-1.svg" },
  { name: "Nome do Fundador", role: "Cofundador · CTO", photo: "/assets/founders/fundador-2.svg" },
];

export const pillars: Pillar[] = [
  { label: "Propósito", text: "Simplificar processos e transformar ideias em soluções digitais." },
  { label: "Missão", text: "Desenvolver soluções tecnológicas eficientes que gerem valor para os negócios." },
  { label: "Visão", text: "Construir tecnologia que acompanhe a evolução das empresas." },
  { label: "Valores", text: "Inovação, compromisso, transparência e qualidade." },
];
