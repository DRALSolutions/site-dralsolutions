import type { ServiceIconName } from "@/data/services";

/** Ícones de linha dos serviços. As classes i-* recebem micro-animações no hover. */
export function ServiceIcon({ name }: { name: ServiceIconName }) {
  switch (name) {
    case "web":
      return (
        <svg viewBox="0 0 48 48">
          <rect x="5" y="9" width="38" height="30" rx="3" />
          <path d="M5 16h38" />
          <path className="i-l" d="m20 22.5-4.5 4.5 4.5 4.5" />
          <path className="i-r" d="m28 22.5 4.5 4.5-4.5 4.5" />
        </svg>
      );
    case "systems":
      return (
        <svg viewBox="0 0 48 48">
          <path className="i-top" d="M24 7 41 15.5 24 24 7 15.5Z" />
          <path className="i-mid" d="m7 23.5 17 8.5 17-8.5" />
          <path className="i-bot" d="m7 31.5 17 8.5 17-8.5" />
        </svg>
      );
    case "mobile":
      return (
        <svg viewBox="0 0 48 48">
          <rect x="13" y="5" width="22" height="38" rx="4.5" />
          <path d="M21 9.5h6" />
          <path className="i-scan" d="M18 20h12M18 25.5h8M18 31h10" />
        </svg>
      );
    case "consulting":
      return (
        <svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="17" />
          <path d="M24 4.5v4M24 39.5v4M4.5 24h4M39.5 24h4" />
          <path className="i-needle" d="m24 14 4 10-4 10-4-10Z" />
        </svg>
      );
  }
}
