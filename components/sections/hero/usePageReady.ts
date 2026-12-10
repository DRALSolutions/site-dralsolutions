"use client";

import { useEffect } from "react";
import { fontsReady } from "@/lib/motion";

/** Dispara a entrada da navbar e da Hero (.is-ready no <html>)
    assim que as fontes carregam — com fallback, se demorarem. */
export function usePageReady() {
  useEffect(() => {
    const root = document.documentElement;
    let started = false;
    let raf = 0;
    const start = () => {
      if (started) return;
      started = true;
      // dois frames para garantir que o estado inicial foi pintado
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => root.classList.add("is-ready")); });
    };
    fontsReady().then(start);
    const fallback = window.setTimeout(start, 1800);
    return () => {
      started = true;
      window.clearTimeout(fallback);
      cancelAnimationFrame(raf);
    };
  }, []);
}
