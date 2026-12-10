import { mulberry32 } from "@/lib/random";
import { svgEl } from "@/lib/svg";

/* Rede de linhas e nós do CTA (mesma linguagem da seção Sobre nós), em branco
   sobre o azul, com uma deriva muito lenta dos nós. Geometria determinística. */

type Node = {
  x: number; y: number; ph: number; sp: number; am: number; deg: number;
  cx: number; cy: number;
  dot?: SVGCircleElement; ring?: SVGCircleElement;
};
type Edge = { a: number; b: number; line?: SVGLineElement };

function buildGeometry() {
  const rnd = mulberry32(19);
  const DX = 78, DY = 64;
  const nodes: Node[] = [];
  const at: Record<string, number> = {};
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      const x = 20 + c * DX + (r % 2 ? DX / 2 : 0);
      const y = 20 + r * DY;
      // concentra a rede no canto superior direito
      const dx = (640 - x) / 560, dy = y / 400;
      if (dx * dx + dy * dy > 1 || rnd() < 0.14) continue;
      at[r + "," + c] = nodes.length;
      nodes.push({ x, y, ph: rnd() * Math.PI * 2, sp: 0.25 + rnd() * 0.35, am: 2.5 + rnd() * 3.5, deg: 0, cx: x, cy: y });
    }
  }
  const edges: Edge[] = [];
  const link = (a: number | undefined, b: number | undefined, p: number) => {
    if (a == null || b == null || rnd() > p) return;
    nodes[a].deg++;
    nodes[b].deg++;
    edges.push({ a, b });
  };
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      const i = at[r + "," + c];
      if (i == null) continue;
      const odd = r % 2;
      link(i, at[r + "," + (c + 1)], 0.7);
      link(i, at[(r + 1) + "," + (odd ? c + 1 : c)], 0.6);
      link(i, at[(r + 1) + "," + (odd ? c : c - 1)], 0.45);
    }
  }
  const used = nodes.filter((n) => n.deg > 0);
  const hubs = used.slice().sort((a, b) => b.deg - a.deg).slice(0, 3);
  return { nodes, edges, used, hubs };
}

/** Monta a rede no <svg>. place(t) posiciona os nós no instante t (segundos). */
export function createCtaNetwork(svg: SVGSVGElement) {
  const { nodes, edges, used, hubs } = buildGeometry();

  svg.textContent = "";
  const gE = svgEl("g", {}, svg);
  const gD = svgEl("g", {}, svg);
  edges.forEach((e) => {
    e.line = svgEl("line", { class: "edge", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 0 }, gE);
  });
  used.forEach((n) => {
    n.dot = svgEl("circle", { class: "dot", r: n.deg > 3 ? 2.6 : 2 }, gD);
    if (hubs.includes(n)) n.ring = svgEl("circle", { class: "hub", r: 8 }, gD);
  });

  const place = (t: number) => {
    used.forEach((n) => {
      n.cx = n.x + Math.sin(t * n.sp + n.ph) * n.am;
      n.cy = n.y + Math.cos(t * n.sp * 0.8 + n.ph) * n.am;
      const cx = n.cx.toFixed(1), cy = n.cy.toFixed(1);
      n.dot!.setAttribute("cx", cx);
      n.dot!.setAttribute("cy", cy);
      if (n.ring) { n.ring.setAttribute("cx", cx); n.ring.setAttribute("cy", cy); }
    });
    edges.forEach((e) => {
      const A = nodes[e.a], B = nodes[e.b];
      e.line!.setAttribute("x1", A.cx.toFixed(1));
      e.line!.setAttribute("y1", A.cy.toFixed(1));
      e.line!.setAttribute("x2", B.cx.toFixed(1));
      e.line!.setAttribute("y2", B.cy.toFixed(1));
    });
  };
  place(0);

  return {
    place,
    lines: edges.map((e) => e.line!),
    dots: used.map((n) => n.dot!).concat(hubs.map((n) => n.ring!)),
    destroy: () => { svg.textContent = ""; },
  };
}
