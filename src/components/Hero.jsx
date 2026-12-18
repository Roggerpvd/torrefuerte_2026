import { ArrowRight } from '@phosphor-icons/react';

export default function Hero() {
  return (
    <section id="inicio" className="hero" aria-labelledby="hero-titulo">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1 id="hero-titulo">Diseñamos, construimos y supervisamos tu próximo proyecto</h1>
          <p className="lead">
            Equipo multidisciplinario de arquitectos e ingenieros en Tacna. Proyectos residenciales,
            comerciales y educativos, con calidad, objetividad y cumplimiento de plazos.
          </p>
          <div className="hero-cta">
            <a className="btn btn--primary" href="#cotizar">
              Solicitar cotización <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a className="btn" href="#proyectos">
              Ver proyectos
            </a>
          </div>
        </div>

        <figure className="hero-visual">
          <img
            src="/imagenes/marca/hero-obra.webp"
            srcSet="/imagenes/marca/hero-obra-md.webp 900w, /imagenes/marca/hero-obra.webp 1600w"
            sizes="(max-width: 860px) 100vw, 42vw"
            alt="Render nocturno de una vivienda moderna con terraza techada, proyecto de Torre Fuerte"
            width="1600"
            height="2200"
            fetchPriority="high"
          />
          <figcaption className="media-tag">Render de proyecto</figcaption>
        </figure>
      </div>
    </section>
  );
}
