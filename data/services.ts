export type ServiceIconName = "web" | "systems" | "mobile" | "consulting";

export type Service = {
  title: string;
  description: string;
  icon: ServiceIconName;
};

export const services: Service[] = [
  {
    title: "Desenvolvimento Web",
    description:
      "Sites, landing pages e plataformas web rápidas, acessíveis e pensadas para converter visitantes em clientes.",
    icon: "web",
  },
  {
    title: "Sistemas Personalizados",
    description:
      "ERPs, CRMs, painéis e automações sob medida, desenhados em torno do fluxo real do seu negócio.",
    icon: "systems",
  },
  {
    title: "Aplicativos Mobile",
    description:
      "Apps iOS e Android com experiência nativa — do protótipo navegável à publicação nas lojas.",
    icon: "mobile",
  },
  {
    title: "Consultoria Tecnológica",
    description:
      "Arquitetura, escolha de stack e roadmap técnico para decidir com clareza antes de investir.",
    icon: "consulting",
  },
];
