import { Plus } from '@phosphor-icons/react';
import { AREAS } from '../data/services.js';

// Una imagen por área; la etiqueta distingue renders de fotos reales de obra.
const IMAGENES = {
  arquitectura: {
    src: '/imagenes/proyectos/viv-6/1.webp',
    alt: 'Vivienda con terraza techada y pérgola',
    tipo: 'Render',
    posicion: '50% 45%',
  },
  ingenieria: {
    src: '/imagenes/proyectos/hid-1/1.webp',
    alt: 'Tubería HDPE instalada junto al canal de riego en Tarata',
    tipo: 'Foto de obra',
  },
  construccion: {
    src: '/imagenes/proyectos/est-1/1.webp',
    alt: 'Pasillo techado con estructura metálica y lona',
    tipo: 'Foto de obra',
  },
};

export default function Services({ onPick }) {
  return (
    <section id="servicios" className="section" aria-labelledby="servicios-titulo">
      <div className="container">
        <div className="section-head">
          <h2 id="servicios-titulo">Servicios integrales de arquitectura, ingeniería y obra</h2>
          <p>Toca cualquier servicio para agregarlo a tu solicitud de cotización.</p>
        </div>

        <div className="svc-grid">
          {AREAS.map((area) => {
            const imagen = IMAGENES[area.id];
            return (
              <article key={area.id} className="svc">
                <figure className="svc-media">
                  <img
                    src={imagen.src}
                    alt={imagen.alt}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: imagen.posicion }}
                  />
                  <figcaption className="media-tag">{imagen.tipo}</figcaption>
                </figure>
                <h3>{area.titulo}</h3>
                <p>{area.resumen}</p>
                <details className="svc-more" open={window.matchMedia('(min-width: 700px)').matches}>
                <summary>Ver {area.items.length} servicios</summary>
                <ul className="svc-list">
                  {area.items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="svc-item"
                        onClick={() => onPick(item.id)}
                        aria-label={`Cotizar ${item.nombre}`}
                      >
                        <span>
                          {item.nombre}
                          {item.detalle && <small>{item.detalle}</small>}
                        </span>
                        <Plus size={18} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
                </details>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
