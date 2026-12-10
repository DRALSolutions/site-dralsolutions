export const SVG_NS = "http://www.w3.org/2000/svg";

type Attrs = Record<string, string | number>;

/** Cria um elemento SVG com atributos e o anexa ao pai. */
export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Attrs,
  parent: Element,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const key in attrs) node.setAttribute(key, String(attrs[key]));
  parent.appendChild(node);
  return node;
}

