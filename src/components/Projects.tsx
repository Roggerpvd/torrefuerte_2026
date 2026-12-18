"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { CATEGORIAS, PROYECTOS, type Categoria, type Proyecto } from "@/data/projects";
import { pedirCotizacion } from "@/lib/cotizar";
import { Reveal } from "./Reveal";

const POR_PAGINA = 9;

export function Projects() {
  const [cat, setCat] = useState<Categoria | "todos">("todos");
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [abierto, setAbierto] = useState<Proyecto | null>(null);

  const lista = useMemo(() => PROYECTOS.filter((p) => cat === "todos" || p.categoria === cat), [cat]);
  const mostrados = lista.slice(0, visibles);

  const cambiarCat = (c: Categoria | "todos") => {
    setCat(c);
    setVisibles(POR_PAGINA);
  };

  return (
    <section id="proyectos" className="section">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Proyectos</span>
          <h2>Obras y diseños que hablan por nosotros</h2>
          <p>Viviendas, interiores y obras ejecutadas en instituciones educativas e infraestructura.</p>
        </Reveal>

        <div className="filters" role="group" aria-label="Filtrar proyectos por categoría">
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              className="chip"
              aria-pressed={cat === c.id}
              onClick={() => cambiarCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="masonry">
          {mostrados.map((p) => (
            <button
              key={p.id}
              type="button"
              className="p-card"
              onClick={() => setAbierto(p)}
              aria-label={`${p.titulo}. Ver ${p.imagenes.length > 1 ? `${p.imagenes.length} fotos` : "foto"}`}
            >
              <span className="p-media">
                <Image
                  src={p.imagenes[0].src}
                  alt={p.imagenes[0].alt}
                  width={p.imagenes[0].w}
                  height={p.imagenes[0].h}
                  sizes="(min-width: 1000px) 380px, (min-width: 620px) 50vw, 100vw"
                />
              </span>
              {p.imagenes.length > 1 && (
                <span className="p-count">
                  <Images aria-hidden="true" /> {p.imagenes.length}
                </span>
              )}
              <span className="p-cap">
                <small>{p.etiqueta}</small>
                <strong>{p.titulo}</strong>
              </span>
            </button>
          ))}
        </div>

        {visibles < lista.length && (
          <div className="more">
            <button type="button" className="btn" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
              Ver más proyectos ({lista.length - visibles})
            </button>
          </div>
        )}
      </div>

      <Lightbox proyecto={abierto} onClose={() => setAbierto(null)} />
    </section>
  );
}

function Lightbox({ proyecto, onClose }: { proyecto: Proyecto | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const n = proyecto?.imagenes.length ?? 0;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (proyecto && !d.open) {
      setI(0);
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!proyecto && d.open) d.close();
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [proyecto]);

  const mover = useCallback((delta: number) => setI((x) => (n ? (x + delta + n) % n : 0)), [n]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") mover(1);
    if (e.key === "ArrowLeft") mover(-1);
  };

  const img = proyecto?.imagenes[i];

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={proyecto ? `Galería: ${proyecto.titulo}` : "Galería"}
      onClose={onClose}
      onKeyDown={onKeyDown}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      {proyecto && img && (
        <div className="lb-panel glass">
          <button type="button" className="btn btn-icon lb-close" onClick={() => ref.current?.close()} aria-label="Cerrar galería">
            <X aria-hidden="true" />
          </button>

          <div className="lb-stage">
            <Image
              key={img.src}
              src={img.src}
              alt={img.alt}
              width={img.w}
              height={img.h}
              sizes="(min-width: 820px) 62vw, 100vw"
              priority
            />
            {n > 1 && (
              <>
                <button type="button" className="btn btn-icon lb-nav prev" onClick={() => mover(-1)} aria-label="Foto anterior">
                  <ChevronLeft aria-hidden="true" />
                </button>
                <button type="button" className="btn btn-icon lb-nav next" onClick={() => mover(1)} aria-label="Foto siguiente">
                  <ChevronRight aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <div className="lb-info">
            <small>{proyecto.etiqueta}</small>
            <h3>{proyecto.titulo}</h3>
            <p>{proyecto.descripcion}</p>
            {n > 1 && (
              <div className="lb-thumbs" role="group" aria-label="Fotos del proyecto">
                {proyecto.imagenes.map((m, k) => (
                  <button
                    key={m.src}
                    type="button"
                    className="lb-thumb"
                    aria-current={k === i}
                    aria-label={`Ver foto ${k + 1} de ${n}`}
                    onClick={() => setI(k)}
                  >
                    <Image src={m.src} alt="" width={120} height={120} sizes="96px" />
                  </button>
                ))}
              </div>
            )}
            <div className="lb-cta">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const p = proyecto;
                  ref.current?.close();
                  pedirCotizacion({
                    servicio: p.servicio,
                    descripcion: `Me interesa un proyecto similar a "${p.titulo}".`,
                  });
                }}
              >
                Cotizar un proyecto similar
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
