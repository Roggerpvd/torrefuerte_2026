import { useLayoutEffect } from 'react';

/**
 * La página "se construye" al desplazarte: primero sube la estructura de cada
 * bloque (la caja), después aparecen los acabados (su contenido) y las imágenes
 * se levantan piso por piso, de abajo hacia arriba.
 *
 * El avance (--b, de 0 a 1) está ligado a la posición del scroll, pero solo
 * crece: al volver hacia arriba nada se desarma. Sin JavaScript o con
 * «reducir movimiento» el contenido se ve completo desde el inicio.
 */
const GRUPOS = [
  ['head', '.section-head'],
  [
    'card',
    '.svc, .p-card, .step, .contact-item, .figures div, .values div, .tray-panel, .tray-tabs, .about-cover, .quote, .quote-aside .help',
  ],
  ['media', '.svc-media, .p-media'],
];

// Cuánto del alto de la pantalla dura la construcción, y cuánto se retrasa cada columna
const TRAMO = 0.24;
const ESCALON = 0.18;
const RETRASO_MEDIA = 0.45;

const suave = (k) => 1 - (1 - k) ** 3;

export function useConstruccion() {
  useLayoutEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const raiz = document.documentElement;
    let vivos = [];

    GRUPOS.forEach(([tipo, selector]) => {
      document.querySelectorAll(`main ${selector.split(', ').join(`, main `)}`).forEach((el) => {
        el.dataset.b = tipo;
        el.style.setProperty('--b', '0');
        vivos.push({ el, tipo, p: 0, col: 0 });
      });
    });

    // Columna de cada elemento dentro de su fila (escalona la construcción)
    const medirColumnas = () => {
      vivos.forEach((it) => {
        const { el, tipo } = it;
        if (tipo !== 'card' || !el.parentElement) return;
        const fila = [...el.parentElement.children].filter(
          (h) => h.dataset.b === 'card' && Math.abs(h.offsetTop - el.offsetTop) < 4,
        );
        it.col = Math.min(3, Math.max(0, fila.indexOf(el)));
      });
    };

    let pendiente = false;
    const pasar = () => {
      pendiente = false;
      const alto = window.innerHeight;
      vivos = vivos.filter((it) => {
        const { el } = it;
        if (!el.isConnected) return false;
        const arriba = el.getBoundingClientRect().top;
        const retraso = it.tipo === 'media' ? RETRASO_MEDIA : it.col * ESCALON;
        const bruto = (alto * 0.98 - arriba) / (alto * TRAMO) - retraso;
        const p = Math.max(it.p, suave(Math.min(1, Math.max(0, bruto))));
        if (p !== it.p) {
          it.p = p;
          if (p >= 1) {
            el.dataset.built = '';
            el.style.removeProperty('--b');
            return false;
          }
          el.style.setProperty('--b', p.toFixed(3));
        }
        return true;
      });
      if (!vivos.length) quitar();
    };
    // Si el scroll se detiene, lo que ya está a la vista termina de construirse
    let reposo;
    const terminar = () => {
      const alto = window.innerHeight;
      const inicio = performance.now();
      const lista = vivos.filter((it) => it.el.getBoundingClientRect().top < alto * 0.92);
      const desde = lista.map((it) => it.p);
      const paso = (t) => {
        const k = suave(Math.min(1, (t - inicio) / 450));
        lista.forEach((it, i) => {
          if (!it.el.isConnected || it.p >= 1) return;
          it.p = Math.max(it.p, desde[i] + (1 - desde[i]) * k);
          if (it.p >= 0.999) {
            it.p = 1;
            it.el.dataset.built = '';
            it.el.style.removeProperty('--b');
          } else it.el.style.setProperty('--b', it.p.toFixed(3));
        });
        vivos = vivos.filter((it) => it.p < 1 && it.el.isConnected);
        if (k < 1) requestAnimationFrame(paso);
        else if (!vivos.length) quitar();
      };
      requestAnimationFrame(paso);
    };
    const pedir = () => {
      clearTimeout(reposo);
      reposo = setTimeout(terminar, 700);
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(pasar);
    };
    const alCambiarTamano = () => {
      medirColumnas();
      pedir();
    };
    const quitar = () => {
      clearTimeout(reposo);
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', alCambiarTamano);
    };

    medirColumnas();
    raiz.classList.add('build-on');
    pasar(); // estado inicial antes del primer pintado
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', alCambiarTamano);

    return () => {
      quitar();
      raiz.classList.remove('build-on');
    };
  }, []);
}
