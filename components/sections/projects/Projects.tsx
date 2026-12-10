"use client";

import { useRef } from "react";
import { RevealTitle } from "@/components/ui/RevealTitle";
import { projects } from "@/data/projects";
import { SECTION_IDS } from "@/lib/sections";
import { CaseStudy } from "./CaseStudy";
import type { ProjectsModel } from "./model";
import { useLaptopRenderer } from "./useLaptopRenderer";
import { useProjectsScroll } from "./useProjectsScroll";
import "./projects.css";

/** 03 / Portfólio — estudos de caso com notebook 3D. */
export function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  // poses compartilhadas entre a coreografia (GSAP) e o renderizador 3D
  const modelRef = useRef<ProjectsModel | null>(null);

  useProjectsScroll({ section: sectionRef, pin: pinRef, track: trackRef, model: modelRef });
  useLaptopRenderer(modelRef);

  return (
    <section ref={sectionRef} className="projects" id={SECTION_IDS.projects} aria-labelledby="projects-title">
      <div ref={pinRef} className="projects__pin">
        <header className="projects__head">
          <RevealTitle
            id="projects-title"
            className="projects__title"
            lines={[<>Ideias <em>que</em></>, <><em>ganharam</em> vida.</>]}
          />
        </header>

        <div className="cases-viewport">
          <ol ref={trackRef} className="cases">
            {projects.map((project) => (
              <CaseStudy key={project.slug} project={project} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
