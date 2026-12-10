"use client";

import { useEffect, type RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { fontsReady, prefersReducedMotion } from "@/lib/motion";
import { SECTION_IDS } from "@/lib/sections";

/* Rodapé "Wordmark Reveal"
   - medição tipográfica: a palavra ocupa a largura e a linha/reflexo encostam na linha de base;
   - desktop: o CTA fica fixo e o rodapé sobe por cima dele; letras, reflexo e faixa
     inferior acompanham o scroll (scrub);
   - mobile: sem pin, o wordmark continua guiado pelo scroll;
   - hover: a letra sobe 6px e um brilho azul atravessa o glifo;
   - movimento reduzido: aparece direto, sem animações. */
export function useWordmarkReveal(rootRef: RefObject<HTMLElement | null>) {
  /* ---------- Métricas: ocupar a largura + achar a linha de base ---------- */
  useEffect(() => {
    const root = rootRef.current;
    const wordmark = root?.querySelector<HTMLElement>(".wfoot__wordmark");
    const row = root?.querySelector<HTMLElement>(".wfoot__row");
    const probe = root?.querySelector<HTMLElement>(".wfoot__probe");
    const letters = root ? [...root.querySelectorAll<HTMLElement>(".wfoot__letter")] : [];
    if (!wordmark || !row || !probe || !letters.length) return;

    let alive = true;
    const measure = () => {
      if (!alive) return;
      const BASE = 200;
      wordmark.style.fontSize = BASE + "px";
      const available = wordmark.clientWidth;
      // largura real das letras (o bloco da linha ocupa 100%, então medimos os glifos)
      const first = letters[0].getBoundingClientRect();
      const last = letters[letters.length - 1].getBoundingClientRect();
      const needed = last.right - first.left;
      if (available > 0 && needed > 0) {
        const fit = Math.max(40, Math.floor(BASE * (available / needed) * 0.995 * 10) / 10);
        wordmark.style.fontSize = fit + "px";
      }
      const descent = Math.max(0, Math.round((row.getBoundingClientRect().bottom - probe.getBoundingClientRect().top) * 10) / 10);
      wordmark.style.setProperty("--descent", descent + "px");
    };
    measure();
    fontsReady().then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(wordmark);
    return () => { alive = false; ro.disconnect(); };
  }, [rootRef]);

  /* ---------- Brilho no hover ---------- */
  useEffect(() => {
    const root = rootRef.current;
    const wordmark = root?.querySelector<HTMLElement>(".wfoot__wordmark");
    if (!root || !wordmark) return;
    const letters = [...root.querySelectorAll<HTMLElement>(".wfoot__letter")];
    const mirrors = [...root.querySelectorAll<HTMLElement>(".wfoot__mirror span")];

    let hover = -1;
    const setHover = (i: number) => {
      if (hover === i) return;
      if (hover >= 0) { letters[hover].classList.remove("is-hover"); mirrors[hover]?.classList.remove("is-hover"); }
      hover = i;
      if (i >= 0) { letters[i].classList.add("is-hover"); mirrors[i]?.classList.add("is-hover"); }
    };
    const enters = letters.map((node, i) => {
      const onEnter = () => {
        setHover(i);
        const glyph = node.firstElementChild as HTMLElement | null;
        if (prefersReducedMotion() || !glyph?.animate || glyph.getAnimations().length) return;
        glyph.animate([{ backgroundPosition: "0% 0%" }, { backgroundPosition: "100% 0%" }],
          { duration: 640, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });
      };
      node.addEventListener("pointerenter", onEnter);
      return onEnter;
    });
    const onLeave = () => setHover(-1);
    wordmark.addEventListener("pointerleave", onLeave);
    return () => {
      letters.forEach((node, i) => node.removeEventListener("pointerenter", enters[i]));
      wordmark.removeEventListener("pointerleave", onLeave);
      setHover(-1);
    };
  }, [rootRef]);

  /* ---------- Revelação ---------- */
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      root.dataset.revealed = "true";
      root.dataset.lit = "true";
      const cleanupBase = () => {
        root.dataset.revealed = "false";
        root.dataset.lit = "false";
      };
      if (prefersReducedMotion()) return cleanupBase;

      const wordmark = root.querySelector(".wfoot__wordmark");
      const letters = root.querySelectorAll(".wfoot__letter");
      const mirror = root.querySelector(".wfoot__reflection");
      const legalParts = root.querySelectorAll(".wfoot__legal > *");
      const cta = document.getElementById(SECTION_IDS.contact);
      const ctaInner = cta?.querySelector(".cta__inner");

      // letras + reflexo + faixa inferior, em função do progresso (0 → 1)
      const wordmarkTimeline = () => gsap.timeline({ defaults: { ease: "none" } })
        .fromTo(letters, { yPercent: 110 }, { yPercent: 0, ease: "power2.out", duration: 0.5, stagger: 0.09 }, 0)
        .fromTo(mirror, { opacity: 0 }, { opacity: 0.12, duration: 0.25 }, 0.55)
        .fromTo(legalParts, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, stagger: 0.05 }, 0.6);

      const mm = gsap.matchMedia();

      // Desktop: o CTA ocupa a tela e fica fixo (pin sem espaçamento); o rodapé,
      // que vem logo depois no fluxo, sobe por cima dele com a própria rolagem.
      mm.add("(min-width: 901px) and (min-height: 560px)", () => {
        if (!cta) return;
        cta.classList.add("cta--stage");
        root.classList.add("wfoot--over");
        const span = () => Math.min(root.offsetHeight, window.innerHeight);

        // 1) CTA fica parado enquanto o rodapé sobe
        ScrollTrigger.create({
          trigger: cta,
          start: "top top",
          end: () => "+=" + span(),
          pin: true,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });

        // 2) profundidade: o CTA recua de leve e escurece; o rodapé "assenta" (cantos e sombra)
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top bottom", end: () => "+=" + span(), scrub: true, invalidateOnRefresh: true },
        })
          .fromTo(ctaInner ?? [], { scale: 1, yPercent: 0 }, { scale: 0.94, yPercent: -6 }, 0)
          .fromTo(cta, { "--dim": 0 }, { "--dim": 0.38 }, 0)
          .fromTo(root, { "--r": "36px", "--sh": 1 }, { "--r": "0px", "--sh": 0 }, 0);

        // 3) wordmark acompanha o final da subida
        ScrollTrigger.create({
          trigger: root,
          start: () => "top+=" + Math.round(span() * 0.35) + " bottom",
          end: "max",
          animation: wordmarkTimeline(),
          scrub: 0.4,
          invalidateOnRefresh: true,
        });

        ScrollTrigger.refresh();
        return () => {
          cta.classList.remove("cta--stage");
          root.classList.remove("wfoot--over");
        };
      });

      // Mobile / telas baixas: sem pin (rolagem natural)
      mm.add("(max-width: 900px), (max-height: 559px)", () => {
        ScrollTrigger.create({
          trigger: wordmark,
          start: "top bottom",
          end: "max",
          animation: wordmarkTimeline(),
          scrub: 0.4,
          invalidateOnRefresh: true,
        });
      });

      return () => {
        mm.revert();
        cleanupBase();
      };
    },
    { dependencies: [] },
  );
}
