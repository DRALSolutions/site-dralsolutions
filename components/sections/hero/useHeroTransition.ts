"use client";

import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { buildCircuit, renderCircuit, type CircuitState } from "./circuit";

type Refs = {
  scene: RefObject<HTMLDivElement | null>;
  hero: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  frame: RefObject<HTMLDivElement | null>;
  circuit: RefObject<SVGSVGElement | null>;
};

/** Mapeia { a: 1 } → { "--a": 1 } para animar CSS custom properties. */
const vars = (o: Record<string, number>) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => ["--" + k, v]));

/* Transição Hero → Serviços (GSAP ScrollTrigger).
   Desktop: a cena fica fixa (pin) enquanto a tipografia se afasta, o circuito
   se expande a partir da mão e a mão sai girando a partir do pulso.
   Sem GSAP ou com "movimento reduzido": nada é escondido nem animado. */
export function useHeroTransition(refs: Refs) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const scene = refs.scene.current;
      const hero = refs.hero.current;
      const stage = refs.stage.current;
      const frame = refs.frame.current;
      const svg = refs.circuit.current;
      if (!scene || !hero || !stage || !frame || !svg) return;

      const root = document.documentElement;
      root.classList.add("motion-ok");

      const st: CircuitState = { nodes: 0, draw: 0, pulse: 0, out: 0 };
      let traces: ReturnType<typeof buildCircuit> = null;
      const render = () => { if (traces) renderCircuit(traces, st); };
      const build = () => {
        traces = buildCircuit({ hero, stage, frame, svg });
        render();
      };

      /* ---------- Mão viva ----------
         Em repouso ela respira (dois ritmos defasados para não parecer um loop
         mecânico). A saída é guiada pelo scroll, abaixo. */
      const breathe = gsap
        .timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" } })
        .to(hero, { "--hi-y": -6, duration: 2.9 }, 0)
        .to(hero, { "--hi-r": 0.55, duration: 3.8 }, 0.4);

      // durante a saída a respiração para e assenta em zero, para não somar movimentos
      let breathOn = true;
      let inView = true;
      const syncBreath = (view?: boolean) => {
        if (view !== undefined) inView = view;
        if (inView && breathOn) breathe.play();
        else breathe.pause();
      };
      const setBreath = (on: boolean) => {
        if (on === breathOn) return;
        breathOn = on;
        if (!on) gsap.to(hero, { "--hi-y": 0, "--hi-r": 0, duration: 0.5, ease: "sine.out", overwrite: "auto" });
        syncBreath();
      };
      ScrollTrigger.create({
        trigger: scene,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => syncBreath(self.isActive),
      });

      /* ---------- Timeline vinculada ao scroll ---------- */
      const mm = gsap.matchMedia();
      mm.add(
        {
          desk: "(min-width: 761px) and (min-aspect-ratio: 4/5)",
          mob: "(max-width: 760px), (max-aspect-ratio: 4/5)",
        },
        (ctx) => {
          const desk = !!ctx.conditions?.desk;
          Object.assign(st, { nodes: 0, draw: 0, pulse: 0, out: 0 });

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: scene,
              start: "top top",
              end: desk ? "+=160%" : "bottom 25%",
              pin: desk,
              scrub: 0.9,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefresh: build,
              onUpdate: (self) => setBreath(self.progress < 0.44),
            },
          });

          const up = { onUpdate: render };
          tl
            // 1. tipografia sai em direções opostas (o rascunho sobe, o lançamento desce)
            .to(hero, { "--draft-x": -70, "--draft-y": -60, "--draft-o": 0, duration: 0.3, ease: "power2.in" }, 0)
            .to(hero, { "--launch-x": 70, "--launch-y": 60, "--launch-o": 0, duration: 0.3, ease: "power2.in" }, 0.04)
            .to(hero, { "--intro-y": 36, "--intro-o": 0, duration: 0.22, ease: "power1.in" }, 0)
            // 2. DRAL perde opacidade e se dissolve para trás
            .to(hero, { "--ghost-o": 0, "--ghost-s": 1.1, duration: 0.38, ease: "power1.inOut" }, 0.06)
            // 3–5. a mão fica no centro enquanto o circuito se expande para as laterais
            .to(st, { nodes: 1, duration: 0.14, ...up }, 0.16)
            .to(st, { draw: 1, duration: 0.42, ...up }, 0.18)
            .to(st, { pulse: 1, duration: 0.4, ...up }, 0.3)
            // os traços escoam para fora da tela, levando o olhar adiante
            .to(st, { out: 1, duration: 0.3, ease: "power1.in", ...up }, 0.64)
            // véu na base: o antebraço se dissolve antes da cena subir
            .to(scene, { "--fade": 1, duration: 0.3, ease: "power1.inOut" }, 0.62)
            // 6. a mão sai num só gesto contínuo: recua de leve e vira um pouco…
            .to(hero, { ...vars({ "hl-y": -2, "hl-r": -2.5, "hl-s": 1.01 }), duration: 0.16, ease: "sine.inOut" }, 0.48)
            //    …e desce suave, girando a partir do pulso
            .to(hero, { ...vars({ "hl-y": 80, "hl-r": 7, "hl-s": 0.93, "hl-x": 2.5 }), duration: 0.32, ease: "power2.in" }, 0.64)
            .to(hero, { "--hand-o": 0, duration: 0.08, ease: "power1.in" }, 0.88);

          build();
          return () => {
            traces = null;
            svg.textContent = "";
          };
        },
      );

      return () => {
        mm.revert();
        svg.textContent = "";
        root.classList.remove("motion-ok");
      };
    },
    { dependencies: [] },
  );
}
