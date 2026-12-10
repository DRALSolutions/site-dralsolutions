"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/* Ponto único de registro dos plugins GSAP. Importe gsap/ScrollTrigger/useGSAP
   sempre daqui, para garantir que o registro aconteça uma vez só. */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };

/** Toca `animation` (pausada) uma única vez, quando `trigger` cruza `start`.
    Use isto em vez de `scrollTrigger: { once: true }` dentro de uma timeline:
    triggers presos a timelines só se medem depois, dentro do refresh de outros
    triggers. Se a página carrega já rolada, um `once` vencido se mata no meio
    desse loop e o ScrollTrigger quebra ("reading 'end'"). Um trigger avulso se
    mede no ato da criação e não tem esse problema. */
export function playOnce(
  trigger: Element | null | undefined,
  start: string,
  animation: gsap.core.Animation,
) {
  if (!trigger) return;
  ScrollTrigger.create({ trigger, start, once: true, onEnter: () => { animation.play(); } });
}
