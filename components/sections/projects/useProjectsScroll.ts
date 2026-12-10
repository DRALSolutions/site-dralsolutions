"use client";

import type { RefObject } from "react";
import { gsap, playOnce, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { hasFinePointer, isLiteDevice, prefersReducedMotion } from "@/lib/motion";
import { SECTION_IDS } from "@/lib/sections";
import {
  AWAY_IN, AWAY_OUT, LID_CLOSED, LID_OPEN, POSE,
  createProjectsModel, type CaseModel, type ProjectsModel,
} from "./model";

type Refs = {
  section: RefObject<HTMLElement | null>;
  pin: RefObject<HTMLDivElement | null>;
  track: RefObject<HTMLOListElement | null>;
  /** recebe o modelo de poses, lido também por useLaptopRenderer */
  model: RefObject<ProjectsModel | null>;
};

const setPose = (c: CaseModel, p: Partial<CaseModel["pose"]>, lid?: number) =>
  Object.assign(c.pose, p, lid === undefined ? {} : { lid });

/* Estudos de caso — coreografia guiada pelo scroll.
   Desktop: passagem lateral Serviços → Projetos, seção pinned, casos na
   horizontal; a tampa do anterior fecha e a do próximo abre.
   Mobile: lista vertical; cada notebook abre ao entrar e fecha ao sair.
   Movimento reduzido: notebooks abertos e estáticos. */
export function useProjectsScroll({ section: sectionRef, pin, track: trackRef, model: modelRef }: Refs) {
  useGSAP(
    () => {
      const section = sectionRef.current;
      const pinEl = pin.current;
      const track = trackRef.current;
      if (!section || !pinEl || !track) return;

      const lite = isLiteDevice();
      const model = createProjectsModel(section, lite);
      modelRef.current = model;
      if (lite) section.classList.add("projects--lite");

      const { cases, tilt } = model;
      const N = cases.length;

      /* ---------- Pintura do fallback CSS ---------- */
      const paintCSS = () => {
        if (model.gl) return;
        cases.forEach((c) => {
          const p = c.pose;
          c.lapEl.style.transform = `translate(0, ${p.y}%) rotateY(${p.ry}deg) rotateX(${p.rx}deg) scale(${p.s})`;
          c.lidEl.style.transform = `rotateX(${p.lid}deg)`;
          c.tiltEl.style.transform = `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`;
        });
      };

      const cleanupBase = () => {
        section.classList.remove("projects--lite");
        modelRef.current = null;
      };
      if (prefersReducedMotion()) return cleanupBase; // poses ficam abertas; o 3D (se houver) desenha uma vez

      gsap.ticker.add(paintCSS);

      let current = -1;
      const setActive = (i: number) => {
        i = Math.max(0, Math.min(N - 1, i));
        if (i === current) return;
        current = i;
        cases.forEach((c, k) => { c.el.inert = k !== i; });
      };

      /* ---------- Título ---------- */
      const headTl = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .from(section.querySelectorAll(".projects__title .ln > span"), {
          yPercent: 110, duration: 1.2, stagger: 0.1, clearProps: "transform",
        }, 0);

      /* ---------- Tilt com o mouse (desktop) ---------- */
      const addTilt = () => {
        if (lite || !hasFinePointer()) return () => {};
        const rx = gsap.quickTo(tilt, "rx", { duration: 0.9, ease: "power3.out" });
        const ry = gsap.quickTo(tilt, "ry", { duration: 0.9, ease: "power3.out" });
        const onMove = (e: PointerEvent) => {
          ry((e.clientX / window.innerWidth - 0.5) * 8);
          rx(-(e.clientY / window.innerHeight - 0.5) * 5);
        };
        const onLeave = () => { rx(0); ry(0); };
        section.addEventListener("pointermove", onMove, { passive: true });
        section.addEventListener("pointerleave", onLeave);
        return () => {
          section.removeEventListener("pointermove", onMove);
          section.removeEventListener("pointerleave", onLeave);
          tilt.rx = tilt.ry = 0;
        };
      };

      const mm = gsap.matchMedia();

      /* =========================================================
         Desktop: passagem lateral + casos na horizontal (pinned)
         ========================================================= */
      mm.add("(min-width: 901px) and (min-aspect-ratio: 4/5) and (min-height: 560px)", () => {
        section.classList.add("projects--h", "projects--pass");
        const services = document.getElementById(SECTION_IDS.services);
        const vw = () => window.innerWidth;
        const vh = () => window.innerHeight;
        const passLen = () => Math.round(vw() * 0.85);

        // estado inicial: todos fechados, fora da pose, sem texto
        cases.forEach((c) => {
          setPose(c, AWAY_IN, LID_CLOSED);
          gsap.set(c.parts, { autoAlpha: 0, x: 40 });
        });

        const HOLD = 0.9;
        const TR = 1.4;
        const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });

        const openCase = (c: CaseModel, at: number, d: number) => {
          tl.fromTo(c.pose, { ...AWAY_IN }, { ...POSE, duration: d, ease: "power3.out", immediateRender: false }, at)
            .fromTo(c.pose, { lid: LID_CLOSED }, { lid: LID_OPEN, duration: d * 0.8, ease: "power2.inOut", immediateRender: false }, at + d * 0.15)
            .to(c.parts, { autoAlpha: 1, x: 0, duration: d * 0.55, stagger: d * 0.06, ease: "power3.out" }, at + d * 0.2);
        };
        const closeCase = (c: CaseModel, at: number, d: number) => {
          tl.fromTo(c.pose, { lid: LID_OPEN }, { lid: LID_CLOSED, duration: d * 0.8, ease: "power2.inOut", immediateRender: false }, at)
            .fromTo(c.pose, { ...POSE }, { ...AWAY_OUT, duration: d, ease: "power2.in", immediateRender: false }, at)
            .to(c.parts, { autoAlpha: 0, x: -40, duration: d * 0.45, stagger: d * 0.03, ease: "power2.in" }, at);
        };

        openCase(cases[0], 0, 1.2);
        const labels = [1.2];
        let t = 1.2;
        for (let i = 0; i < N - 1; i++) {
          t += HOLD;
          closeCase(cases[i], t, TR * 0.5);
          tl.to(track, { xPercent: (-100 * (i + 1)) / N, duration: TR, ease: "power2.inOut" }, t);
          openCase(cases[i + 1], t + TR * 0.42, TR * 0.6);
          t += TR;
          labels.push(t);
        }
        t += HOLD;
        const last = cases[N - 1];
        tl.fromTo(last.pose, { lid: LID_OPEN }, { lid: LID_CLOSED, duration: 1, ease: "power2.inOut", immediateRender: false }, t)
          .fromTo(last.pose, { s: 1, y: 0 }, { s: 0.86, y: 4, duration: 1, ease: "power2.inOut", immediateRender: false }, t);
        const total = t + 1;

        const seqLen = () => Math.round(vh() * total * 0.42);

        const pinST = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => "+=" + (passLen() + seqLen()),
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        });

        // Serviços fica parado enquanto os Projetos entram pela direita
        if (services) {
          ScrollTrigger.create({
            trigger: services,
            start: () => pinST.start,
            end: () => pinST.start + passLen(),
            pin: true,
            pinSpacing: false,
          });
        }
        const svcHead = services?.querySelector(".services__head");
        const svcList = services?.querySelector(".svc-list");
        const pass = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: section,
            start: () => pinST.start,
            end: () => pinST.start + passLen(),
            scrub: 1,
            invalidateOnRefresh: true,
            refreshPriority: -1,
            onUpdate: (self) => { if (self.progress > 0.3) headTl.play(); },
          },
        }).fromTo(pinEl, { x: () => vw() }, { x: 0 }, 0);
        if (svcHead) pass.to(svcHead, { x: () => -vw() }, 0);
        if (svcList) pass.to(svcList, { x: () => -vw() * 1.1 }, 0);

        const onRefreshInit = () => { gsap.set(pinEl, { x: 0 }); };
        const onRefresh = () => { pass.progress(pass.scrollTrigger?.progress ?? 0); };
        ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
        ScrollTrigger.addEventListener("refresh", onRefresh);

        // sequência (scrub) — sem invalidateOnRefresh para preservar os estados iniciais
        const indexAt = (time: number) => {
          let idx = 0;
          for (let i = 1; i < N; i++) if (time >= labels[i] - TR * 0.5) idx = i;
          return idx;
        };
        ScrollTrigger.create({
          trigger: section,
          start: () => pinST.start + passLen(),
          end: () => pinST.start + passLen() + seqLen(),
          animation: tl,
          scrub: 0.8,
          onUpdate: () => setActive(indexAt(tl.time())),
        });
        current = -1;
        setActive(0);

        const killTilt = addTilt();

        return () => {
          killTilt();
          ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          section.classList.remove("projects--h", "projects--pass");
          cases.forEach((c) => { c.el.inert = false; setPose(c, POSE, LID_OPEN); });
        };
      });

      /* =========================================================
         Mobile / telas estreitas: lista vertical
         ========================================================= */
      mm.add("(max-width: 900px), (max-aspect-ratio: 4/5), (max-height: 559px)", () => {
        playOnce(section, "top 75%", headTl);

        cases.forEach((c) => {
          setPose(c, AWAY_IN, LID_CLOSED);
          // abre ao entrar, fica aberto no meio da tela, fecha ao sair por cima
          gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: c.device, start: "top 92%", end: "bottom 2%", scrub: 0.6 },
          })
            .fromTo(c.pose, { ...AWAY_IN }, { ...POSE, duration: 0.3, ease: "power2.out" }, 0)
            .fromTo(c.pose, { lid: LID_CLOSED }, { lid: LID_OPEN, duration: 0.25, ease: "power2.inOut" }, 0.05)
            .fromTo(c.pose, { lid: LID_OPEN }, { lid: LID_CLOSED, duration: 0.22, ease: "power2.inOut", immediateRender: false }, 0.78)
            .fromTo(c.pose, { ...POSE }, { ...AWAY_OUT, duration: 0.22, ease: "power2.in", immediateRender: false }, 0.78);

          const text = gsap.timeline({ paused: true })
            .from(c.parts, { autoAlpha: 0, y: 22, duration: 0.8, stagger: 0.06, ease: "power3.out" }, 0);
          playOnce(c.el.querySelector(".case__text"), "top 85%", text);
        });

        return () => cases.forEach((c) => setPose(c, POSE, LID_OPEN));
      });

      return () => {
        mm.revert();
        gsap.ticker.remove(paintCSS);
        cases.forEach((c) => {
          c.lapEl.style.transform = "";
          c.lidEl.style.transform = "";
          c.tiltEl.style.transform = "";
        });
        cleanupBase();
      };
    },
    { dependencies: [] },
  );
}
