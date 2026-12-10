"use client";

import { useEffect, useRef } from "react";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { differentials } from "@/data/differentials";
import { gsap, playOnce, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { SECTION_IDS } from "@/lib/sections";
import "./why.css";

/** 05 / Diferenciais — "Por que DRAL?" */
export function Why() {
  const sectionRef = useRef<HTMLElement>(null);

  /* Toque: sem hover, o item que passa pelo centro da tela recebe o mesmo destaque (.is-active). */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const items = [...section.querySelectorAll<HTMLElement>(".why__item")];
    const touch = window.matchMedia("(hover: none)");
    let io: IntersectionObserver | null = null;

    const sync = () => {
      io?.disconnect();
      io = null;
      items.forEach((it) => it.classList.remove("is-active"));
      if (!touch.matches) return;
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => e.target.classList.toggle("is-active", e.isIntersecting));
      }, { rootMargin: "-42% 0px -42% 0px" });
      items.forEach((it) => io!.observe(it));
    };
    sync();
    touch.addEventListener("change", sync);
    return () => {
      touch.removeEventListener("change", sync);
      io?.disconnect();
    };
  }, []);

  /* Entrada: título linha a linha, divisórias se desenham e os itens sobem em sequência. */
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion()) return;

      const tl = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .from(section.querySelectorAll(".why__title .ln > span"), { yPercent: 110, duration: 1.15, stagger: 0.08, clearProps: "transform" }, 0)
        .from(section.querySelector(".why__lede"), { opacity: 0, y: 16, duration: 0.9, clearProps: "all" }, 0.4);

      section.querySelectorAll<HTMLElement>(".why__item").forEach((it, i) => {
        const at = 0.2 + i * 0.08;
        tl.fromTo(it, { "--line": 0 }, { "--line": 1, duration: 1, ease: "power3.inOut" }, at)
          .from(it.querySelectorAll(".why__num, .why__name, .why__desc"), {
            opacity: 0, y: 18, duration: 0.8, stagger: 0.05, ease: "power3.out", clearProps: "opacity,transform",
          }, at + 0.15);
      });

      playOnce(section, "top 78%", tl);
    },
    { dependencies: [] },
  );

  return (
    <section ref={sectionRef} className="why" id={SECTION_IDS.differentials} aria-labelledby="why-title">
      <div className="why__intro">
        <RevealTitle
          id="why-title"
          className="why__title"
          lines={[
            "Não entregamos",
            "apenas código.",
            <em key="a">Criamos soluções</em>,
            <em key="b">que fazem sentido.</em>,
          ]}
        />
        <p className="why__lede">
          Cada projeto começa com um desafio. Nosso trabalho é transformar necessidades reais em
          soluções digitais eficientes, modernas e preparadas para evoluir.
        </p>
      </div>

      <ol className="why__list">
        {differentials.map((item, i) => {
          const n = String(i + 1).padStart(2, "0");
          return (
            <li className="why__item" key={item.title}>
              <span className="why__rule" aria-hidden="true" />
              <span className="why__num" aria-hidden="true"><span data-n={n}>{n}</span></span>
              <h3 className="why__name">{item.title}</h3>
              <p className="why__desc">{item.description}</p>
              <span className="why__mark" aria-hidden="true">
                <svg viewBox="0 0 16 16"><path d="m4.2 8.4 2.5 2.4 5.1-5.6" /></svg>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
