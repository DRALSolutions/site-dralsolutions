/* Consultas de mídia usadas pelas animações (apenas no cliente). */

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasFinePointer = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Aparelhos modestos: menos núcleos ou pouca memória. */
export const isLiteDevice = () => {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 2;
};

/** Usuário pediu economia de dados. */
export const prefersSaveData = () => {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !!nav.connection?.saveData;
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Resolve após o carregamento das fontes (ou imediatamente, se não houver suporte). */
export const fontsReady = (): Promise<unknown> =>
  document.fonts?.ready ?? Promise.resolve();
