import { useCallback, useEffect, useRef } from 'react';
import { CaretLeft, CaretRight, FileText, X } from '@phosphor-icons/react';
import { miniatura } from '../data/projects.js';

export default function Lightbox({ proyecto, indice, onIndice, onCerrar, onCotizar }) {
  const total = proyecto.imagenes.length;
  const cerrarRef = useRef(null);
  const inicioX = useRef(null);

  const ir = useCallback(
    (delta) => onIndice((i) => (i + delta + total) % total),
    [onIndice, total],
  );

  // Teclado, bloqueo de scroll y foco
  useEffect(() => {
    const previo = document.activeElement;
    const scrollPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cerrarRef.current?.focus();

    const alTeclear = (e) => {
      if (e.key === 'Escape') onCerrar();
      else if (e.key === 'ArrowRight') ir(1);
      else if (e.key === 'ArrowLeft') ir(-1);
      else if (e.key === 'Tab') {
        // Mantiene el foco dentro del visor
        const foco = [...document.querySelectorAll('.lightbox button:not([disabled])')];
        if (!foco.length) return;
        const primero = foco[0];
        const ultimo = foco[foco.length - 1];
        if (e.shiftKey && document.activeElement === primero) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primero.focus();
        }
      }
    };
    window.addEventListener('keydown', alTeclear);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      document.body.style.overflow = scrollPrevio;
      previo?.focus?.();
    };
  }, [ir, onCerrar]);

  // Precarga de la imagen siguiente y anterior
  useEffect(() => {
    [1, -1].forEach((d) => {
      const im = new Image();
      im.src = proyecto.imagenes[(indice + d + total) % total].src;
    });
  }, [indice, proyecto, total]);

  const actual = proyecto.imagenes[indice];

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Galería: ${proyecto.titulo}`}
    >
      <div className="lb-top">
        <h3>
          {proyecto.titulo}
          <small>
            {proyecto.tipo}
            {proyecto.cliente ? ` · ${proyecto.cliente}` : ''}
          </small>
        </h3>
        <button
          ref={cerrarRef}
          type="button"
          className="icon-btn"
          onClick={onCerrar}
          aria-label="Cerrar galería"
        >
          <X size={20} />
        </button>
      </div>

      <div
        className="lb-stage"
        onClick={(e) => e.target === e.currentTarget && onCerrar()}
        onTouchStart={(e) => {
          inicioX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (inicioX.current == null) return;
          const dx = e.changedTouches[0].clientX - inicioX.current;
          inicioX.current = null;
          if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
        }}
      >
        {total > 1 && (
          <button type="button" className="lb-nav lb-prev" onClick={() => ir(-1)} aria-label="Foto anterior">
            <CaretLeft size={26} />
          </button>
        )}
        <img key={actual.src} src={actual.src} alt={actual.alt} />
        {total > 1 && (
          <button type="button" className="lb-nav lb-next" onClick={() => ir(1)} aria-label="Foto siguiente">
            <CaretRight size={26} />
          </button>
        )}
      </div>

      <div className="lb-bottom">
        <p className="lb-caption" aria-live="polite">
          {actual.alt}
          {total > 1 && ` · ${indice + 1} / ${total}`}
        </p>
        {total > 1 && (
          <div className="lb-thumbs">
            {proyecto.imagenes.map((im, i) => (
              <button
                key={im.src}
                type="button"
                aria-label={`Ver foto ${i + 1}`}
                aria-current={i === indice}
                onClick={() => onIndice(i)}
              >
                <img src={miniatura(im.src)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
        <button type="button" className="btn btn--primary btn--sm" onClick={() => onCotizar(proyecto)}>
          <FileText size={16} /> Cotizar algo similar
        </button>
      </div>
    </div>
  );
}
