import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { CATEGORIAS, PROYECTOS, miniatura } from '../data/projects.js';
import Lightbox from './Lightbox.jsx';

function Tarjeta({ proyecto, onAbrir, onCotizar }) {
  const portada = proyecto.imagenes[0];
  const total = proyecto.imagenes.length;
  const lugar = [proyecto.cliente, proyecto.ubicacion].filter(Boolean).join(' · ');
  return (
    <article className="p-card">
      <button
        type="button"
        className="p-media"
        onClick={onAbrir}
        aria-label={`Ver galería de ${proyecto.titulo}`}
      >
        <img
          src={portada.src}
          srcSet={`${miniatura(portada.src)} 480w, ${portada.src} 1200w`}
          sizes="(max-width: 600px) 100vw, (max-width: 940px) 50vw, 400px"
          alt={portada.alt}
          loading="lazy"
          decoding="async"
        />
      </button>

      <div className="p-body">
        <div className="p-meta">
          <span>{proyecto.tipo}</span>
          <span>
            {total} {total > 1 ? 'fotos' : 'foto'}
          </span>
        </div>
        <h3>{proyecto.titulo}</h3>
        <p>{proyecto.descripcion}</p>
        {lugar && <p className="p-place">{lugar}</p>}
      </div>

      <div className="p-actions">
        <button type="button" className="link" onClick={onCotizar}>
          Cotizar similar <ArrowRight size={16} aria-hidden="true" />
        </button>
        <button type="button" className="link" onClick={onAbrir}>
          Ver galería
        </button>
      </div>
    </article>
  );
}

const POR_PAGINA = 6;

export default function Projects({ onCotizar }) {
  const [categoria, setCategoria] = useState('todos');
  const [abierto, setAbierto] = useState(null); // { id, indice }
  const [visibles, setVisibles] = useState(POR_PAGINA);

  const [remoto, setRemoto] = useState({ propios: [], ocultos: [] });
  // Si el servidor no responde, se muestran los proyectos incluidos en la web
  useEffect(() => {
    fetch('/api/proyectos')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.propios && setRemoto(d))
      .catch(() => {});
  }, []);
  const todos = [...remoto.propios, ...PROYECTOS.filter((p) => !remoto.ocultos.includes(p.id))];
  const contarPorCategoria = (id) => todos.filter((p) => id === 'todos' || p.categoria === id).length;

  const pistaRef = useRef(null);
  const activoRef = useRef(null);

  // Recorta la capa resaltada para que solo se vea sobre el filtro elegido
  useLayoutEffect(() => {
    const pista = pistaRef.current;
    const medir = () => {
      const boton = pista.querySelector('[aria-pressed="true"]');
      const derecha = pista.offsetWidth - boton.offsetLeft - boton.offsetWidth;
      activoRef.current.style.clipPath = `inset(0 ${derecha}px 0 ${boton.offsetLeft}px round 10px)`;
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(pista);
    return () => ro.disconnect();
  }, [categoria]);

  const filtrados = todos.filter((p) => categoria === 'todos' || p.categoria === categoria);
  const lista = filtrados.slice(0, visibles);
  const restantes = filtrados.length - lista.length;
  const proyectoAbierto = abierto && todos.find((p) => p.id === abierto.id);

  return (
    <section id="proyectos" className="section" aria-labelledby="proyectos-titulo">
      <div className="container">
        <div className="section-head">
          <h2 id="proyectos-titulo">Proyectos que hablan por nosotros</h2>
          <p>Diseños residenciales, interiores y obras ejecutadas para colegios y entidades públicas.</p>
        </div>

        <div className="filters" role="group" aria-label="Filtrar proyectos por categoría">
          <div className="filters-track" ref={pistaRef}>
            {CATEGORIAS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chip"
                aria-pressed={categoria === c.id}
                onClick={() => {
                  setCategoria(c.id);
                  setVisibles(POR_PAGINA);
                }}
              >
                {c.nombre}
                <span className="count">{contarPorCategoria(c.id)}</span>
              </button>
            ))}
            <div className="filters-active" ref={activoRef} aria-hidden="true">
              {CATEGORIAS.map((c) => (
                <span key={c.id} className="chip">
                  {c.nombre}
                  <span className="count">{contarPorCategoria(c.id)}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-grid" aria-live="polite">
          {lista.map((p) => (
            <Tarjeta
              key={p.id}
              proyecto={p}
              onAbrir={() => setAbierto({ id: p.id, indice: 0 })}
              onCotizar={() => onCotizar(p)}
            />
          ))}
        </div>

        {restantes > 0 && (
          <div className="p-more">
            <button type="button" className="btn" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
              Ver más proyectos ({restantes})
            </button>
          </div>
        )}

        <p className="p-note">
          Los proyectos marcados como «Render» son diseños 3D; «Obra ejecutada» corresponde a fotos
          reales de obra.
        </p>
      </div>

      {proyectoAbierto && (
        <Lightbox
          proyecto={proyectoAbierto}
          indice={abierto.indice}
          onIndice={(fn) =>
            setAbierto((a) => ({ ...a, indice: typeof fn === 'function' ? fn(a.indice) : fn }))
          }
          onCerrar={() => setAbierto(null)}
          onCotizar={(p) => {
            setAbierto(null);
            onCotizar(p);
          }}
        />
      )}
    </section>
  );
}
