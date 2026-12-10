import type { ReactNode } from "react";
import { ArrowIcon } from "./ArrowIcon";

type Props = {
  href: string;
  variant: "primary" | "ink";
  block?: boolean;
  className?: string;
  children: ReactNode;
};

/** Botão-link da marca (.btn) com seta animada no hover. */
export function ButtonLink({ href, variant, block, className, children }: Props) {
  const classes = ["btn", `btn--${variant}`, block && "btn--block", className]
    .filter(Boolean)
    .join(" ");
  return (
    <a className={classes} href={href}>
      <span>{children}</span>
      <ArrowIcon className="btn__arrow" />
    </a>
  );
}
