import Image from "next/image";
import type { Founder } from "@/data/about";
import { site } from "@/data/site";

/** Dois retratos ligados por uma linha com nós — a mesma "conexão" da ilustração. */
export function Founders({ founders }: { founders: Founder[] }) {
  return (
    <div className="founders">
      <span className="founders__link" aria-hidden="true"><i /></span>
      {founders.map((f, i) => (
        <figure className="founder" key={`${f.name}-${i}`}>
          <div className="founder__photo">
            <Image
              src={f.photo}
              alt={`Foto de ${f.name}, cofundador da ${site.name}`}
              width={600}
              height={750}
            />
          </div>
          <figcaption>
            <span className="founder__name">{f.name}</span>
            <span className="founder__role">{f.role}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
