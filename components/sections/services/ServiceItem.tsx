import { SwapArrows } from "@/components/ui/ArrowIcon";
import type { Service } from "@/data/services";
import { ServiceIcon } from "./ServiceIcon";

type Props = { service: Service; index: number; href: string };

/** Linha editorial de um serviço (número · ícone · título · descrição · seta). */
export function ServiceItem({ service, index, href }: Props) {
  return (
    <li className="svc">
      <a className="svc__link" href={href}>
        <span className="svc__rule" aria-hidden="true" />
        <span className="svc__num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <span className="svc__icon" aria-hidden="true"><ServiceIcon name={service.icon} /></span>
        <h3 className="svc__title">{service.title}</h3>
        <p className="svc__desc">{service.description}</p>
        <span className="svc__arrow" aria-hidden="true"><SwapArrows /></span>
      </a>
    </li>
  );
}
