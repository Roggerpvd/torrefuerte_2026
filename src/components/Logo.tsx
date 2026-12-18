import Link from "next/link";
import { SITE } from "@/data/site";

// Logo original de Torre Fuerte: fondo negro y marca blanca en cualquier tema
export function LogoMark() {
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">
      <rect width="512" height="512" rx="112" fill="#000" />
      <rect x="3" y="3" width="506" height="506" rx="109" fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="6" />
      <path fill="#fff" fillRule="evenodd" d="M441,225 L441,262 L467,262 L467,226 L466,225 Z M428,225 L352,225 L351,226 L351,448 L352,449 L389,449 L389,379 L390,378 L428,378 L428,341 L390,341 L389,340 L389,264 L391,262 L428,262 Z M81,225 L81,262 L118,262 L120,264 L120,449 L157,449 L157,225 Z M81,158 L81,186 L196,186 L197,187 L197,449 L234,449 L234,187 L235,186 L273,186 L274,187 L274,449 L311,449 L312,448 L312,187 L313,186 L427,186 L428,185 L428,158 Z M49,110 L49,185 L50,186 L68,186 L68,147 L69,146 L423,146 L424,145 L426,146 L440,146 L441,147 L441,186 L466,186 L467,185 L466,110 Z M384,37 L384,70 L467,70 L467,39 L466,37 Z M217,37 L217,70 L299,70 L299,37 Z M49,37 L49,70 L132,70 L132,37 Z" transform="translate(256 256) scale(0.76) translate(-258 -243)" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label={`${SITE.nombre} ${SITE.subtitulo}, ir al inicio`}>
      <span className="logo-mark">
        <LogoMark />
      </span>
      <span className="logo-text">
        <strong>{SITE.nombre}</strong>
        <small>{SITE.subtitulo}</small>
      </span>
    </Link>
  );
}
