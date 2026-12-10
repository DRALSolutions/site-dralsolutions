"use client";

import { useRef } from "react";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { services } from "@/data/services";
import { gsap, playOnce, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { SECTION_IDS, anchor } from "@/lib/sections";
import { ServiceItem } from "./ServiceItem";
import "./services.css";

export function Services() {
  const sectionRef = useRef<HTMLElement>(null);

  /* Revelação progressiva: título linha a linha, depois cada serviço
     (a divisória se desenha e o conteúdo sobe em sequência). */
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion()) return;

      const head = gsap
        .timeline({ paused: true })
        .from(section.querySelectorAll(".services__title .ln > span"), {
          yPercent: 108, duration: 1.2, ease: "expo.out", stagger: 0.12, clearProps: "transform",
        })
        .from(section.querySelector(".services__lede"), {
          opacity: 0, y: 18, duration: 1, ease: "power3.out", clearProps: "all",
        }, 0.3);
      playOnce(section, "top 82%", head);

      section.querySelectorAll<HTMLElement>(".svc").forEach((row) => {
        const parts = row.querySelectorAll(".svc__num, .svc__icon, .svc__title, .svc__desc, .svc__arrow");
        const tl = gsap
          .timeline({ paused: true })
          .from(row.querySelector(".svc__rule"), { scaleX: 0, duration: 1.1, ease: "expo.inOut", clearProps: "transform" })
          .from(parts, {
            opacity: 0, y: 22, duration: 0.9, ease: "power3.out", stagger: 0.06, clearProps: "opacity,transform",
          }, 0.25);
        playOnce(row, "top 88%", tl);
      });
    },
    { dependencies: [] },
  );

  return (
    <section ref={sectionRef} className="services" id={SECTION_IDS.services} aria-labelledby="services-title">
      <div className="services__head">
        <div>
          <RevealTitle
            id="services-title"
            className="services__title"
            lines={["Transformamos", <><em>ideias em</em> soluções.</>]}
          />
        </div>
        <p className="services__lede">
          Do primeiro rascunho ao produto no ar: uma equipe, um processo e quatro
          frentes de atuação para tirar sua ideia do papel.
        </p>
      </div>

      <ol className="svc-list">
        {services.map((service, i) => (
          <ServiceItem key={service.title} service={service} index={i} href={anchor(SECTION_IDS.contact)} />
        ))}
      </ol>
    </section>
  );
}
