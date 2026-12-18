import { useEffect } from 'react';

const TARJETAS = '.svc, .p-card, .step, .contact-item, .figures div, .values div, .tray-panel';

/** Luz que sigue al cursor en las tarjetas y sección activa en el menú. */
export function useInteractivo() {
  useEffect(() => {
    const alMover = (e) => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target.closest?.(TARJETAS);
      if (!el) return;
      const caja = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - caja.left}px`);
      el.style.setProperty('--my', `${e.clientY - caja.top}px`);
    };
    document.addEventListener('pointermove', alMover, { passive: true });

    const enlaces = [...document.querySelectorAll('.nav a')];
    const io = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((en) => {
          if (!en.isIntersecting) return;
          enlaces.forEach((a) => {
            if (a.hash === `#${en.target.id}`) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          });
        });
      },
      // Solo cuenta la franja central de la pantalla
      { rootMargin: '-45% 0px -54% 0px' },
    );
    document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s));

    return () => {
      document.removeEventListener('pointermove', alMover);
      io.disconnect();
    };
  }, []);
}
