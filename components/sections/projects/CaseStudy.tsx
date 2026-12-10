import { ArrowIcon } from "@/components/ui/ArrowIcon";
import type { Project } from "@/data/projects";
import { Laptop } from "./Laptop";

/** Estudo de caso: notebook à esquerda e texto editorial à direita. */
export function CaseStudy({ project }: { project: Project }) {
  const titleId = `case-${project.slug}`;
  return (
    <li className="case" data-slug={project.slug} data-screen={project.screen} aria-labelledby={titleId}>
      <div className="case__device">
        <Laptop slug={project.slug} name={project.name} screen={project.screen} />
        {/* recebe a imagem do modelo 3D quando o WebGL está disponível */}
        <canvas className="lap-gl" aria-hidden="true" />
      </div>
      <div className="case__text">
        <h3 className="case__name" id={titleId}>{project.name}</h3>
        <p className="case__desc">{project.description}</p>
        <a className="case__btn" href={project.href} aria-label={`Conhecer o projeto ${project.name}`}>
          <span>Conhecer o projeto</span>
          <ArrowIcon />
        </a>
      </div>
    </li>
  );
}
