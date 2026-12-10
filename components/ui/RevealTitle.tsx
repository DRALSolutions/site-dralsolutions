import type { ReactNode } from "react";

type Props = {
  id: string;
  className: string;
  /** Cada item vira uma linha mascarada (.ln > span), revelada pelas animações de entrada. */
  lines: ReactNode[];
};

/** Título editorial dividido em linhas para a revelação "de baixo para cima". */
export function RevealTitle({ id, className, lines }: Props) {
  return (
    <h2 id={id} className={className}>
      {lines.map((line, i) => (
        <span className="ln" key={i}>
          <span>{line}</span>
        </span>
      ))}
    </h2>
  );
}
