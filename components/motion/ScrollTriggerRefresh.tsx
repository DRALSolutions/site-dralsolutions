"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { fontsReady } from "@/lib/motion";

/** Fontes e mídia alteram medidas depois da montagem: recalcula os ScrollTriggers.
    Fica por último na página, depois de todas as seções criarem os seus. */
export function ScrollTriggerRefresh() {
  useEffect(() => {
    let alive = true;
    const refresh = () => { if (alive) ScrollTrigger.refresh(); };
    fontsReady().then(refresh);
    if (document.readyState === "complete") refresh();
    else window.addEventListener("load", refresh, { once: true });
    return () => {
      alive = false;
      window.removeEventListener("load", refresh);
    };
  }, []);
  return null;
}
