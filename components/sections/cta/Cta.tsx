"use client";

import { useRef } from "react";
import { SwapArrows } from "@/components/ui/ArrowIcon";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { contact } from "@/data/site";
import { gsap, playOnce, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { SECTION_IDS } from "@/lib/sections";
import { createCtaNetwork } from "./ctaNetwork";
import "./cta.css";

/** 09 / CTA final — "Vamos conversar". */
export function Cta() {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const netRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const panel = panelRef.current;
      const svg = netRef.current;
      if (!section || !panel || !svg) return;

      const net = createCtaNetwork(svg);
      if (prefersReducedMotion()) return net.destroy; // tudo estático e visível

      /* ---------- Deriva lenta (só roda com a seção visível) ---------- */
      const tick = (time: number) => net.place(time);
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          if (self.isActive) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
        },
      });

      /* ---------- Entrada ---------- */
      // painel: cartão arredondado → largura total, acompanhando o scroll
      gsap.fromTo(panel, { "--ci": () => Math.round(window.innerWidth * 0.045) + "px", "--cr": "28px" }, {
        "--ci": "0px",
        "--cr": "0px",
        ease: "none",
        scrollTrigger: { trigger: section, start: "top bottom", end: "top 45%", scrub: 0.6, invalidateOnRefresh: true },
      });

      // headline linha a linha, depois descrição, botão e a rede se desenhando
      const tl = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .from(section.querySelectorAll(".cta__title .ln > span"), { yPercent: 110, duration: 1.25, stagger: 0.12, clearProps: "transform" })
        .fromTo(section.querySelector(".cta__foot"), { "--line": 0 }, { "--line": 1, duration: 1.1, ease: "power3.inOut" }, 0.3)
        .from(section.querySelector(".cta__lede"), { opacity: 0, y: 18, duration: 0.9, clearProps: "all" }, 0.45)
        .from(section.querySelector(".cta__btn"), { opacity: 0, y: 22, duration: 0.9, ease: "power3.out", clearProps: "opacity,transform" }, 0.6)
        .fromTo(net.lines, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.6, stagger: { each: 0.025, from: "end" }, ease: "power2.inOut" }, 0.1)
        .from(net.dots, { opacity: 0, duration: 0.8, stagger: { each: 0.02, from: "end" }, ease: "power1.out" }, 0.5);
      playOnce(section, "top 75%", tl);

      return () => {
        gsap.ticker.remove(tick);
        net.destroy();
      };
    },
    { dependencies: [] },
  );

  return (
    <section ref={sectionRef} className="cta" id={SECTION_IDS.contact} aria-labelledby="cta-title">
      <div ref={panelRef} className="cta__panel">
        {/* rede de conexões (desenhada em ctaNetwork.ts) */}
        <svg ref={netRef} className="cta__net" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true" />

        <div className="cta__inner">
          <RevealTitle
            id="cta-title"
            className="cta__title"
            lines={["Seu próximo projeto", <>começa <em>aqui.</em></>]}
          />

          <div className="cta__foot">
            <p className="cta__lede">
              Conte para nós sua ideia e descubra como a tecnologia pode transformar seu negócio.
            </p>
            <a className="cta__btn" href={contact.quote}>
              <span className="cta__btn-label">Solicitar um orçamento</span>
              <span className="cta__btn-icon" aria-hidden="true"><SwapArrows /></span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
