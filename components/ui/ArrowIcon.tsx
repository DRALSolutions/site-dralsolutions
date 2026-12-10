type Props = { className?: string };

/** Seta diagonal (↗) usada em botões e links da marca. */
export function ArrowIcon({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

/** Par de setas para o efeito "sai uma, entra outra" no hover (classes a1/a2). */
export function SwapArrows() {
  return (
    <>
      <ArrowIcon className="a1" />
      <ArrowIcon className="a2" />
    </>
  );
}
