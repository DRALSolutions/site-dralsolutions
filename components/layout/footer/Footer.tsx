"use client";

import Image from "next/image";
import { useRef } from "react";
import { footerColumns } from "@/data/footer";
import { contact, legalLinks, site } from "@/data/site";
import { SECTION_IDS, anchor } from "@/lib/sections";
import { SocialLinks } from "./SocialLinks";
import { useWordmarkReveal } from "./useWordmarkReveal";
import "./footer.css";

const WORDMARK = ["D", "R", "A", "L"];

/** Rodapé "Wordmark Reveal": letras que sobem através de uma linha,
    reflexo espelhado e brilho no hover. */
export function Footer() {
  const rootRef = useRef<HTMLElement>(null);
  useWordmarkReveal(rootRef);

  return (
    <footer ref={rootRef} className="wfoot" data-revealed="false" data-lit="false">
      <div className="wfoot__wrap">
        <div className="wfoot__top">
          <div className="wfoot__brand">
            <a className="wfoot__id" href={anchor(SECTION_IDS.top)} aria-label={`${site.name} — voltar ao início`}>
              <Image src="/assets/logo-symbol.png" alt="" width={894} height={780} sizes="68px" />
              <span className="wfoot__name">{site.name}</span>
            </a>
            <p className="wfoot__slogan">{site.slogan}.</p>
            <p className="wfoot__blurb">
              Desenvolvemos soluções digitais que simplificam processos, conectam pessoas e
              impulsionam negócios.
            </p>
          </div>

          <div className="wfoot__cols">
            {footerColumns.map((col) => (
              <nav className="wfoot__col" aria-label={col.title} key={col.title}>
                <p className="wfoot__col-title">{col.title}</p>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.label}><a href={link.href}>{link.label}</a></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="wfoot__wordmark" role="img" aria-label="DRAL">
          <div className="wfoot__row">
            {WORDMARK.map((letter) => (
              <span className="wfoot__letter" aria-hidden="true" key={letter}>
                <span className="wfoot__glyph">{letter}</span>
              </span>
            ))}
            <span className="wfoot__probe" aria-hidden="true" />
          </div>
          <div className="wfoot__floor" aria-hidden="true" />
          <div className="wfoot__reflection" aria-hidden="true">
            <div className="wfoot__mirror">
              {WORDMARK.map((letter) => <span key={letter}>{letter}</span>)}
            </div>
          </div>
        </div>

        <div className="wfoot__legal">
          <p className="wfoot__copy">
            © {site.copyrightYear} {site.name}. Todos os direitos reservados.
          </p>
          <div className="wfoot__legal-end">
            <ul className="wfoot__legal-links">
              {legalLinks.map((link) => (
                <li key={link.label}><a href={link.href}>{link.label}</a></li>
              ))}
            </ul>
            <SocialLinks contact={contact} />
          </div>
        </div>
      </div>
    </footer>
  );
}
