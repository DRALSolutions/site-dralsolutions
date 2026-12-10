/* Modelo compartilhado da seção Projetos.
   As animações (GSAP) não mexem direto no DOM do notebook: elas animam um
   objeto de "pose" por caso. Quem desenha a pose é:
   - o modelo 3D real (useLaptopRenderer, Three.js + GLB), quando disponível;
   - o notebook em CSS 3D, como fallback (sem WebGL, aparelho modesto…). */

export type Pose = {
  /** rotação X/Y (graus), deslocamento vertical (% da tampa) e escala */
  rx: number;
  ry: number;
  y: number;
  s: number;
  /** abertura da tampa (graus, convenção do CSS: −86 fechada … 11 aberta) */
  lid: number;
};

export type CaseModel = {
  el: HTMLElement;
  slug: string;
  screen: string;
  device: HTMLElement;
  tiltEl: HTMLElement;
  lapEl: HTMLElement;
  lidEl: HTMLElement;
  canvas: HTMLCanvasElement;
  /** nome, descrição e botão — animados em conjunto */
  parts: HTMLElement[];
  pose: Pose;
};

export type ProjectsModel = {
  section: HTMLElement;
  cases: CaseModel[];
  /** inclinação extra guiada pelo mouse (desktop) */
  tilt: { rx: number; ry: number };
  /** true quando o renderizador 3D assumiu o desenho */
  gl: boolean;
  /** aparelho modesto: fica no fallback CSS, sem tilt */
  lite: boolean;
};

// pose aberta (igual à do CSS) e poses de entrada/saída
export const POSE = { rx: -12, ry: 14, y: 0, s: 1 };
export const AWAY_IN = { rx: -24, ry: -24, y: -16, s: 0.8 };
export const AWAY_OUT = { rx: -22, ry: 36, y: -16, s: 0.8 };
export const LID_OPEN = 11;
export const LID_CLOSED = -86;

/** Lê os casos renderizados na seção e monta o modelo de poses. */
export function createProjectsModel(section: HTMLElement, lite: boolean): ProjectsModel {
  const q = <T extends Element = HTMLElement>(sel: string, root: ParentNode) => root.querySelector<T>(sel)!;
  const cases = [...section.querySelectorAll<HTMLElement>(".case")].map((el) => ({
    el,
    slug: el.dataset.slug ?? "",
    screen: el.dataset.screen ?? "",
    device: q(".case__device", el),
    tiltEl: q(".lap-tilt", el),
    lapEl: q(".lap", el),
    lidEl: q(".lap__lid", el),
    canvas: q<HTMLCanvasElement>(".lap-gl", el),
    parts: [q(".case__name", el), q(".case__desc", el), q(".case__btn", el)],
    pose: { ...POSE, lid: LID_OPEN },
  }));
  return { section, cases, tilt: { rx: 0, ry: 0 }, gl: false, lite };
}
