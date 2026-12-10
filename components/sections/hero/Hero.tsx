"use client";

import { useRef } from "react";
import { preload } from "react-dom";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { site } from "@/data/site";
import { SECTION_IDS, anchor } from "@/lib/sections";
import { cssVars } from "@/lib/style";
import { useHandMask } from "./useHandMask";
import { useHeroTransition } from "./useHeroTransition";
import { usePageReady } from "./usePageReady";
import { usePointerParallax } from "./usePointerParallax";
import { useVideoAutoplay } from "./useVideoAutoplay";
import "./hero.css";

const POSTER = "/assets/poster.jpg";
const VIDEO = "/assets/mao-robotica-alpha.mp4";
const GHOST_LETTERS = ["D", "R", "A", "L"];

export function Hero() {
  preload(POSTER, { as: "image" });

  const sceneRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const circuitRef = useRef<SVGSVGElement>(null);

  usePageReady();
  usePointerParallax();
  useVideoAutoplay(videoRef);
  useHandMask(videoRef, frontRef);
  useHeroTransition({
    scene: sceneRef,
    hero: heroRef,
    stage: stageRef,
    frame: frameRef,
    circuit: circuitRef,
  });

  return (
    // Cena: envolve a seção para o pin + transição no scroll
    <div ref={sceneRef} className="scene">
      <section ref={heroRef} className="hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="sr-only">
          {site.name} — {site.slogan}
        </h1>

        {/* Stage: vídeo + palavra DRAL de profundidade (mesmo contexto de mistura) */}
        <div ref={stageRef} className="hero__stage" aria-hidden="true">
          <div className="ghost" style={cssVars({ "--d": -1 })}>
            <span className="ghost__word">
              {GHOST_LETTERS.map((letter, i) => (
                <span key={letter} style={cssVars({ "--i": i })}>{letter}</span>
              ))}
            </span>
          </div>

          {/* Vídeo empilhado: metade de cima = cor, metade de baixo = máscara da mão */}
          <div ref={frameRef} className="hero__frame hero__frame--back">
            <video
              ref={videoRef}
              className="hero__video"
              src={VIDEO}
              autoPlay
              muted
              loop
              playsInline
              disablePictureInPicture
              preload="auto"
              tabIndex={-1}
            />
          </div>
          {/* Mesma mão, recortada pela máscara e desenhada NA FRENTE do texto (WebGL) */}
          <canvas ref={frontRef} className="hero__frame hero__frame--front" />
        </div>

        {/* Composição tipográfica */}
        <div className="hero__type" aria-hidden="true">
          <div className="block block--draft" style={cssVars({ "--d": 0.6 })}>
            <span className="word-do">Do</span>
            <span className="word-big"><span>Rascunho</span></span>
          </div>

          <div className="block block--launch" style={cssVars({ "--d": -0.6 })}>
            <span className="word-ao">ao</span>
            <span className="word-big word-launch">
              <span>
                <span className="l1">Lança<span className="hy">-</span></span>
                <span className="l2">mento</span>
              </span>
            </span>
          </div>
        </div>

        <div className="hero__intro">
          <p>
            Estúdio de engenharia de software. Projetamos e desenvolvemos{" "}
            <strong>sistemas e produtos digitais sob medida</strong> — da primeira ideia
            ao deploy em produção.
          </p>
          <div className="hero__actions">
            <ButtonLink variant="ink" href={anchor(SECTION_IDS.contact)}>
              Iniciar um projeto
            </ButtonLink>
            <a className="link" href={anchor(SECTION_IDS.differentials)}>Como trabalhamos</a>
          </div>
        </div>
      </section>

      {/* Linhas de circuito da transição (geradas em useHeroTransition) */}
      <svg ref={circuitRef} className="circuit" aria-hidden="true" focusable="false" />
    </div>
  );
}
