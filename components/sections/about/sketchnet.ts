import { clamp01, easeInOutCubic, easeOutCubic } from "@/lib/motion";
import { mulberry32 } from "@/lib/random";
import { svgEl } from "@/lib/svg";

/* Ilustração "Do rascunho à conexão" (SVG gerado aqui, sem bibliotecas extras):
     1. traços soltos e irregulares são desenhados, como um rascunho;
     2. as pontas convergem e surgem pontos azuis nos encontros;
     3. tudo se alinha numa rede geométrica precisa, que permanece.
   A geometria é determinística (mesma semente → mesmo desenho). */

type Node = {
  x: number; y: number; jx: number; jy: number; deg: number; order: number;
  dot?: SVGCircleElement; ring?: SVGCircleElement; pulse?: SVGCircleElement;
};
type Edge = {
  a: number; b: number;
  ea: [number, number]; eb: [number, number];
  amp: number; f1: number; f2: number; p1: number; p2: number; ov: number;
  order: number; path?: SVGPathElement;
};

// rabiscos de rascunho que somem quando a estrutura se organiza
const SCRIBBLES = [
  // laço solto em volta de uma região
  "M150 118 C 96 104, 70 164, 104 204 C 140 246, 236 238, 252 186 C 266 140, 214 100, 160 112 C 130 118, 118 132, 126 140",
  // traço ondulado + seta
  "M318 352 C 352 330, 380 372, 414 350 S 470 330, 500 344 M488 334 L 502 344 L 486 352",
  // anotação rápida
  "M404 70 C 430 58, 452 84, 476 66",
];

function buildGeometry() {
  const rnd = mulberry32(7);
  const rr = (a: number, b: number) => a + rnd() * (b - a);

  // malha triangular recortada por uma elipse → rede orgânica, mas geométrica
  const COLS = 7, ROWS = 6, DX = 80, DY = 66, X0 = 20, Y0 = 45;
  const nodes: Node[] = [];
  const at: Record<string, number> = {};
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = X0 + c * DX + (r % 2 ? DX / 2 : 0);
      const y = Y0 + r * DY;
      const ex = (x - 280) / 272, ey = (y - 210) / 200;
      if (ex * ex + ey * ey > 1) continue;
      if (rnd() < 0.1) continue; // vazios deixam a rede respirar
      at[r + "," + c] = nodes.length;
      nodes.push({ x, y, jx: rr(-22, 22), jy: rr(-18, 18), deg: 0, order: 0 });
    }
  }

  const edges: Edge[] = [];
  const link = (a: number | undefined, b: number | undefined, keep: number) => {
    if (a == null || b == null || rnd() > keep) return;
    nodes[a].deg++;
    nodes[b].deg++;
    edges.push({
      a, b,
      // rascunho: pontas soltas, ondulação e leve "passar do ponto"
      ea: [rr(-16, 16), rr(-16, 16)], eb: [rr(-16, 16), rr(-16, 16)],
      amp: rr(3, 9), f1: rr(1.2, 2.6), f2: rr(3, 5.5), p1: rr(0, 6.28), p2: rr(0, 6.28),
      ov: rr(0.04, 0.12),
      order: 0,
    });
  };
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = at[r + "," + c];
      if (i == null) continue;
      const odd = r % 2;
      link(i, at[r + "," + (c + 1)], 0.72);                     // horizontal
      link(i, at[(r + 1) + "," + (odd ? c + 1 : c)], 0.62);      // diagonal ↘
      link(i, at[(r + 1) + "," + (odd ? c : c - 1)], 0.5);       // diagonal ↙
    }
  }
  // garante que nenhum ponto fique solto
  nodes.forEach((n, i) => {
    if (n.deg) return;
    let best = -1, bd = 1e9;
    nodes.forEach((m, j) => {
      if (j === i) return;
      const d = (m.x - n.x) ** 2 + (m.y - n.y) ** 2;
      if (d < bd) { bd = d; best = j; }
    });
    if (best >= 0) link(i, best, 1);
  });

  // ordem de desenho: da esquerda para a direita, como uma mão rascunhando
  edges.forEach((e) => {
    const A = nodes[e.a], B = nodes[e.b];
    e.order = ((A.x + B.x) / 2 + (A.y + B.y) * 0.25) / 680;
  });
  nodes.forEach((n) => { n.order = (n.x + n.y * 0.25) / 680; });
  const hubs = nodes.slice().sort((m, n) => n.deg - m.deg).slice(0, 5);

  return { nodes, edges, hubs };
}

/** Monta a ilustração no <svg> e devolve render(p), com p de 0 (rascunho) a 1 (rede pronta). */
export function createSketchnet(svg: SVGSVGElement) {
  const { nodes, edges, hubs } = buildGeometry();

  svg.textContent = "";
  const gScrib = svgEl("g", {}, svg);
  const gEdges = svgEl("g", {}, svg);
  const gRings = svgEl("g", {}, svg);
  const gDots = svgEl("g", {}, svg);

  const scribbles = SCRIBBLES.map((d) =>
    svgEl("path", { class: "scribble", d, pathLength: 1, "stroke-dasharray": 1 }, gScrib));
  edges.forEach((e) => { e.path = svgEl("path", { class: "edge", pathLength: 1, "stroke-dasharray": 1 }, gEdges); });
  nodes.forEach((n) => { n.dot = svgEl("circle", { class: "dot", r: 0, cx: n.x, cy: n.y }, gDots); });
  hubs.forEach((n) => {
    n.ring = svgEl("circle", { class: "ring", r: 8, cx: n.x, cy: n.y, opacity: 0 }, gRings);
    n.pulse = svgEl("circle", { class: "ring ring--pulse", r: 8, cx: n.x, cy: n.y, opacity: 0 }, gRings);
  });

  const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
  const K = 12;
  const f = (v: number) => v.toFixed(1);

  function render(p: number) {
    const connect = easeInOutCubic(seg(p, 0.34, 0.6));   // pontas convergem
    const organize = easeInOutCubic(seg(p, 0.55, 0.86)); // rede se alinha
    const loose = 1 - connect;
    const wobble = 1 - organize;

    edges.forEach((e) => {
      const A = nodes[e.a], B = nodes[e.b];
      const ax = A.x + A.jx * wobble + e.ea[0] * loose;
      const ay = A.y + A.jy * wobble + e.ea[1] * loose;
      const bx = B.x + B.jx * wobble + e.eb[0] * loose;
      const by = B.y + B.jy * wobble + e.eb[1] * loose;
      const dx = bx - ax, dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const ov = e.ov * wobble;
      let d = "";
      let px = 0, py = 0;
      for (let k = 0; k <= K; k++) {
        const t = -ov + (k / K) * (1 + 2 * ov);
        const s = k / K;
        const env = Math.sin(Math.PI * s); // ondulação some nas pontas
        const off = e.amp * wobble * env * (0.6 * Math.sin(e.f1 * Math.PI * s + e.p1) + 0.4 * Math.sin(e.f2 * Math.PI * s + e.p2));
        const x = ax + dx * t + nx * off;
        const y = ay + dy * t + ny * off;
        if (k === 0) d = "M" + f(x) + " " + f(y);
        else d += " Q" + f(px) + " " + f(py) + " " + f((px + x) / 2) + " " + f((py + y) / 2);
        px = x;
        py = y;
      }
      d += " L" + f(px) + " " + f(py);
      const path = e.path!;
      path.setAttribute("d", d);
      const draw = easeOutCubic(seg(p, 0.02 + e.order * 0.3, 0.02 + e.order * 0.3 + 0.17));
      path.setAttribute("stroke-dashoffset", f(1 - draw));
      path.setAttribute("opacity", (0.42 + 0.5 * organize).toFixed(2));
    });

    nodes.forEach((n) => {
      const show = easeOutCubic(seg(p, 0.36 + n.order * 0.22, 0.36 + n.order * 0.22 + 0.1));
      n.dot!.setAttribute("cx", f(n.x + n.jx * wobble));
      n.dot!.setAttribute("cy", f(n.y + n.jy * wobble));
      n.dot!.setAttribute("r", f(2.6 * show * (n.ring ? 1.25 : 1)));
    });

    const ring = easeOutCubic(seg(p, 0.84, 0.97));
    hubs.forEach((n) => {
      n.ring!.setAttribute("opacity", ring.toFixed(2));
      n.ring!.setAttribute("r", f(4 + 5 * ring));
      n.pulse!.setAttribute("opacity", p >= 1 ? "1" : "0");
    });

    const scribDraw = easeOutCubic(seg(p, 0, 0.3));
    const scribFade = 1 - seg(p, 0.5, 0.74);
    scribbles.forEach((s, i) => {
      s.setAttribute("stroke-dashoffset", f(1 - clamp01(scribDraw * 1.15 - i * 0.08)));
      s.setAttribute("opacity", (0.55 * scribFade).toFixed(2));
    });

    svg.classList.toggle("is-built", p >= 1);
  }

  return { render, destroy: () => { svg.textContent = ""; svg.classList.remove("is-built"); } };
}
