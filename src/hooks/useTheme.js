import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const KEY = 'tf-theme';

const leerGuardado = () => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
};

const sistema = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || leerGuardado() || sistema(),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#0a1122' : '#ecf1fa');
  }, [theme]);

  // Si la persona nunca eligió un tema, seguimos el del sistema.
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const alCambiar = () => {
      if (!leerGuardado()) setTheme(mq.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', alCambiar);
    return () => mq.removeEventListener('change', alCambiar);
  }, []);

  const alternar = useCallback((evento) => {
    const actual = document.documentElement.dataset.theme;
    const next = actual === 'dark' ? 'light' : 'dark';
    const aplicar = () => {
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* sin almacenamiento */
    }

    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reducido) {
      aplicar();
      return;
    }
    // El tema nuevo se abre en círculo desde el botón pulsado
    const caja = evento?.currentTarget?.getBoundingClientRect();
    const x = caja ? caja.left + caja.width / 2 : window.innerWidth;
    const y = caja ? caja.top + caja.height / 2 : 0;
    const radio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transicion = document.startViewTransition(() => flushSync(aplicar));
    transicion.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
          {
            duration: 550,
            easing: 'cubic-bezier(0.77, 0, 0.175, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});
  }, []);

  return { theme, alternar };
}
