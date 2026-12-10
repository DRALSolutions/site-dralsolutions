"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { mainNav, site } from "@/data/site";
import { SECTION_IDS, anchor } from "@/lib/sections";
import { prefersReducedMotion } from "@/lib/motion";
import "./navbar.css";

const SHEET_ID = "menu-mobile";
const SHEET_EXIT_MS = 420;

export function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [sheetHidden, setSheetHidden] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [solid, setSolid] = useState(false);

  /* ---------- Estado de rolagem ----------
     is-scrolled: saiu do topo · is-solid: o conteúdo (Serviços) passou por baixo */
  useEffect(() => {
    const services = document.getElementById(SECTION_IDS.services);
    const sync = () => {
      setScrolled(window.scrollY > 8);
      const h = navRef.current?.offsetHeight || 64;
      setSolid(!!services && services.getBoundingClientRect().top <= h);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  /* ---------- Menu mobile ---------- */
  const setMenu = useCallback((next: boolean) => {
    if (next) {
      setSheetHidden(false);
      requestAnimationFrame(() => setOpen(true)); // deixa o painel pintar antes da transição
    } else {
      setOpen(false);
      if (prefersReducedMotion()) setSheetHidden(true);
    }
  }, []);

  // o painel só sai do layout depois da transição de fechamento
  useEffect(() => {
    if (open || sheetHidden) return;
    const id = window.setTimeout(() => setSheetHidden(true), SHEET_EXIT_MS);
    return () => window.clearTimeout(id);
  }, [open, sheetHidden]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      toggleRef.current?.focus();
    };
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const desktop = window.matchMedia("(min-width: 901px)");
    const onDesktop = (m: MediaQueryListEvent) => { if (m.matches) setMenu(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open, setMenu]);

  const navClass = ["nav", scrolled && "is-scrolled", solid && "is-solid", open && "is-open"]
    .filter(Boolean)
    .join(" ");

  return (
    <header ref={navRef} className={navClass} data-reveal="nav">
      <div className="nav__bar">
        <a className="nav__brand" href={anchor(SECTION_IDS.top)} aria-label={`${site.name} — início`}>
          <Image
            src="/assets/logo-nav.png"
            alt={site.name}
            width={560}
            height={159}
            sizes="120px"
            loading="eager"
          />
        </a>

        <nav className="nav__links" aria-label="Principal">
          {mainNav.map((link) => (
            <a key={link.label} href={link.href}>{link.label}</a>
          ))}
        </nav>

        <div className="nav__end">
          <ButtonLink className="nav__cta" variant="primary" href={anchor(SECTION_IDS.contact)}>
            Fale conosco
          </ButtonLink>
          <button
            ref={toggleRef}
            className="nav__toggle"
            type="button"
            aria-expanded={open}
            aria-controls={SHEET_ID}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenu(!open)}
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      <div
        className="nav__sheet"
        id={SHEET_ID}
        hidden={sheetHidden}
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); }}
      >
        <nav aria-label="Menu móvel">
          {mainNav.map((link, i) => (
            <a key={link.label} href={link.href}>
              <i>{String(i + 1).padStart(2, "0")}</i>
              {link.label}
            </a>
          ))}
        </nav>
        <ButtonLink variant="primary" block href={anchor(SECTION_IDS.contact)}>
          Fale conosco
        </ButtonLink>
      </div>
    </header>
  );
}
