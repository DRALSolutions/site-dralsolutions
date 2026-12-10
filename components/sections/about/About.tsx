"use client";

import { useRef } from "react";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { founders, pillars } from "@/data/about";
import { gsap, playOnce, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { SECTION_IDS } from "@/lib/sections";
import { Founders } from "./Founders";
import { createSketchnet } from "./sketchnet";
import "./about.css";

/** 06 / Sobre nós — "Quem somos". */
export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const art = artRef.current;
      const svg = svgRef.current;
      if (!section || !art || !svg) return;

      const sketch = createSketchnet(svg);
      // sem animação: mostra direto a estrutura final
      if (prefersReducedMotion()) {
        sketch.render(1);
        return sketch.destroy;
      }

      /* ---------- Ilustração guiada pelo scroll ----------
         O progresso acompanha o scroll, mas nunca volta
         (não reinicia com pequenas rolagens). */
      const state = { p: 0 };
      let reached = 0;
      sketch.render(0);

      const st = ScrollTrigger.create({
        trigger: art,
        start: "top 88%",
        end: "center 55%", // alcançável mesmo no fim da página
        onUpdate: (self) => {
          if (self.progress <= reached) return; // rolar para cima não desfaz o desenho
          reached = self.progress;
          gsap.to(state, {
            p: reached,
            duration: 0.9,
            ease: "power2.out",
            overwrite: true,
            onUpdate: () => sketch.render(state.p),
            onComplete: () => { if (reached >= 1) st.kill(); },
          });
        },
      });

      /* ---------- Entrada dos textos e fundadores ---------- */
      const link = section.querySelector(".founders__link");
      const intro = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .from(section.querySelectorAll(".about__title .ln > span"), { yPercent: 110, duration: 1.15, stagger: 0.09, clearProps: "transform" })
        .from(section.querySelector(".about__lede"), { opacity: 0, y: 16, duration: 0.9, clearProps: "all" }, 0.35)
        // fundadores: os nós acendem, a linha os conecta e os retratos sobem
        .fromTo(link, { "--dot": 0, "--line": 0 }, { "--dot": 1, duration: 0.5, ease: "back.out(2)" }, 0.55)
        .to(link, { "--line": 1, duration: 0.9, ease: "power3.inOut" }, 0.75)
        .from(section.querySelectorAll(".founder"), { opacity: 0, y: 24, duration: 0.9, stagger: 0.12, ease: "power3.out", clearProps: "opacity,transform" }, 0.6);
      playOnce(section, "top 78%", intro);

      /* ---------- Pilares ---------- */
      const pillarsEl = section.querySelector(".about__pillars");
      if (pillarsEl) {
        const tl = gsap
          .timeline({ paused: true })
          .fromTo(pillarsEl, { "--line": 0 }, { "--line": 1, duration: 1.1, ease: "power3.inOut" })
          .from(pillarsEl.querySelectorAll(".pillar"), {
            opacity: 0, y: 18, duration: 0.8, stagger: 0.09, ease: "power3.out", clearProps: "opacity,transform",
          }, 0.2);
        playOnce(pillarsEl, "top 90%", tl);
      }

      return sketch.destroy;
    },
    { dependencies: [] },
  );

  return (
    <section ref={sectionRef} className="about" id={SECTION_IDS.about} aria-labelledby="about-title">
      <div className="about__grid">
        <div className="about__intro">
          <RevealTitle
            id="about-title"
            className="about__title"
            lines={[
              "Não construímos apenas",
              "sistemas. Transformamos",
              <><em>ideias</em> em <em>soluções.</em></>,
            ]}
          />
          <p className="about__lede">
            Somos uma empresa de tecnologia dedicada ao desenvolvimento de soluções digitais que{" "}
            <strong>simplificam processos</strong>, <strong>conectam pessoas</strong> e{" "}
            <strong>impulsionam negócios</strong>.
          </p>

          <Founders founders={founders} />
        </div>

        {/* Ilustração "Do rascunho à conexão" — desenhada em sketchnet.ts */}
        <div ref={artRef} className="about__art" aria-hidden="true">
          <svg ref={svgRef} className="sketchnet" viewBox="0 0 560 420" preserveAspectRatio="xMidYMid meet" />
        </div>
      </div>

      <ul className="about__pillars">
        {pillars.map((p) => (
          <li className="pillar" key={p.label}>
            <h3 className="pillar__label">{p.label}</h3>
            <p className="pillar__text">{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
