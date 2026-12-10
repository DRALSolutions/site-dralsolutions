import type { CSSProperties } from "react";

/** Atalho para CSS custom properties no atributo style do React. */
export const cssVars = (vars: Record<`--${string}`, string | number>) =>
  vars as CSSProperties;
