import { site, type Contact } from "@/data/site";

type Props = { contact: Contact };

/** Ícones de contato do rodapé (LinkedIn, WhatsApp, e-mail). */
export function SocialLinks({ contact }: Props) {
  return (
    <ul className="wfoot__socials" aria-label="Redes e contato">
      <li>
        <a href={contact.linkedin} aria-label={`${site.name} no LinkedIn`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect width="4" height="12" x="2" y="9" />
            <circle cx="4" cy="4" r="2" />
          </svg>
        </a>
      </li>
      <li>
        <a href={contact.whatsapp} aria-label={`Fale com a ${site.name} no WhatsApp`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
          </svg>
        </a>
      </li>
      <li>
        <a href={contact.email} aria-label={`Enviar e-mail para a ${site.name}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </a>
      </li>
    </ul>
  );
}
