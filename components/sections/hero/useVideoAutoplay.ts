"use client";

import { useEffect, type RefObject } from "react";

/** Garante o autoplay (muted + inline) e retoma ao voltar para a aba
    (alguns navegadores móveis pausam o vídeo). */
export function useVideoAutoplay(videoRef: RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const tryPlay = () => { video.play().catch(() => {}); };
    const onVisible = () => { if (!document.hidden) tryPlay(); };

    if (video.readyState >= 2) tryPlay();
    else video.addEventListener("canplay", tryPlay, { once: true });
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      video.removeEventListener("canplay", tryPlay);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [videoRef]);
}
