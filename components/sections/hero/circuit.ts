import { clamp01, easeOutCubic } from "@/lib/motion";
import { svgEl } from "@/lib/svg";

/* Circuito da transição Hero → Serviços: traços finos que saem das bordas
   da mão e se espalham até as laterais da tela, com pulsos de luz. */

type Point = [number, number];

// bordas aproximadas da mão no vídeo ([v, u] = fração de altura/largura do quadro)
const LEFT: Point[] = [[0.40, 0.398], [0.48, 0.400], [0.56, 0.405], [0.64, 0.413], [0.72, 0.440]];
const RIGHT: Point[] = [[0.34, 0.637], [0.44, 0.622], [0.56, 0.590], [0.64, 0.574], [0.72, 0.560]];

/** Progresso de cada fase (0 → 1), animado pela timeline do scroll. */
export type CircuitState = { nodes: number; draw: number; pulse: number; out: number };

type Trace = {
  pts: Point[];
  delay: number;
  path: SVGPathElement;
  pulse: SVGPathElement;
  node: SVGCircleElement;
  bends: SVGCircleElement[];
};

type Layout = {
  hero: HTMLElement;
  stage: HTMLElement;
  frame: HTMLElement;
  svg: SVGSVGElement;
};

/** Desenha os traços a partir da geometria atual do quadro de vídeo. */
export function buildCircuit({ hero, stage, frame, svg }: Layout): Trace[] | null {
  const W = hero.offsetWidth;
  const H = hero.offsetHeight;
  if (!W || !H) return null;

  // geometria do quadro de vídeo sem transforms (left:50% + translateX(-50%))
  const fw = frame.offsetWidth, fh = frame.offsetHeight;
  const fx = stage.offsetLeft + frame.offsetLeft - fw / 2;
  const fy = stage.offsetTop + frame.offsetTop;
  const P = (u: number, v: number): Point => [fx + u * fw, fy + v * fh];

  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.textContent = "";

  const unit = Math.min(H, 900) / 810;
  const gTraces = svgEl("g", {}, svg);
  const gPulses = svgEl("g", {}, svg);
  const gNodes = svgEl("g", {}, svg);

  const traces: Trace[] = [];
  const make = (defs: Point[], dir: -1 | 1) => {
    defs.forEach(([v, u], i) => {
      const k = i - 2; // -2..2: leque vertical
      const [x0, y0] = P(u, v);
      if (y0 < 0 || y0 > H) return;
      const start: Point = [x0 + dir * 14, y0];
      const run = (34 + Math.abs(k) * 28) * unit;
      const dy = k * 58 * unit;
      const p1: Point = [start[0] + dir * run, y0];
      const p2: Point = [p1[0] + dir * Math.abs(dy), y0 + dy];
      const p3: Point = [dir < 0 ? -2 : W + 2, y0 + dy];
      const pts = dy === 0 ? [start, p3] : [start, p1, p2, p3];
      const soft = Math.abs(k) === 2;
      traces.push({
        pts,
        delay: Math.abs(k) * 0.07 + (dir > 0 ? 0.03 : 0),
        path: svgEl("path", { class: "trace" + (soft ? " trace--soft" : ""), pathLength: 1 }, gTraces),
        pulse: svgEl("path", { class: "pulse", pathLength: 1 }, gPulses),
        node: svgEl("circle", { class: "node", r: 3.2 }, gNodes),
        bends: pts.slice(1, -1).map(() => svgEl("circle", { class: "bend", r: 1.6 }, gNodes)),
      });
    });
  };
  make(LEFT, -1);
  make(RIGHT, 1);

  for (const t of traces) {
    const d = "M" + t.pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
    t.path.setAttribute("d", d);
    t.pulse.setAttribute("d", d);
    t.node.setAttribute("cx", String(t.pts[0][0]));
    t.node.setAttribute("cy", String(t.pts[0][1]));
    t.bends.forEach((b, i) => {
      b.setAttribute("cx", String(t.pts[i + 1][0]));
      b.setAttribute("cy", String(t.pts[i + 1][1]));
    });
  }
  return traces;
}

/** Aplica o progresso das fases aos traços. */
export function renderCircuit(traces: Trace[], st: CircuitState) {
  for (const t of traces) {
    // entrada: o traço se desenha da mão até a borda da tela
    const draw = easeOutCubic(clamp01((st.draw * 1.35 - t.delay) / 0.9));
    // saída: o traço "escoa" para fora da tela, apagando a partir da mão
    const out = easeOutCubic(clamp01((st.out * 1.3 - t.delay * 0.5) / 0.9));
    t.path.style.strokeDashoffset = String(out > 0 ? -out : 1 - draw);

    const pl = clamp01(st.pulse * 1.25 - t.delay * 0.6);
    t.pulse.style.strokeDashoffset = String(0.06 - pl * 1.08);
    t.pulse.style.opacity = String(Math.sin(Math.PI * pl) * (1 - out));

    const nodeO = clamp01(st.nodes * 1.6 - t.delay) * (1 - clamp01(out * 2.5));
    t.node.style.opacity = String(nodeO);
    t.bends.forEach((b, i) => {
      const at = (i + 1) / t.pts.length;
      b.style.opacity = String(draw > at && out < at ? nodeO : 0);
    });
  }
}
