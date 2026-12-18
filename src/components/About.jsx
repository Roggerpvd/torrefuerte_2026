import { EMPRESA, VALORES } from '../data/company.js';

export default function About() {
  return (
    <section id="nosotros" className="section" aria-labelledby="nosotros-titulo">
      <div className="container">
        <div className="about">
          <figure className="about-cover">
            <img
              src="/imagenes/marca/brochure-portada-md.webp"
              alt="Portada del brochure institucional de Torre Fuerte Arquitectos e Ingenieros"
              loading="lazy"
              width="700"
              height="1011"
            />
          </figure>

          <div className="about-copy">
            <h2 id="nosotros-titulo">
              Un equipo multidisciplinario con ética seria y responsable
            </h2>
            <p>
              Somos un equipo de profesionales de la ingeniería, la arquitectura y la construcción.
              Generamos los conceptos e ideas que se transforman en proyectos residenciales,
              comerciales, educativos y más, con altos estándares de calidad, objetividad e innovación.
            </p>
            <p>
              Garantizamos la calidad de nuestros trabajos y el cumplimiento de los plazos acordados,
              gracias a la experiencia y profesionalidad de nuestro equipo.
            </p>
            <dl className="values">
              {VALORES.map((v) => (
                <div key={v.titulo}>
                  <dt>{v.titulo}</dt>
                  <dd>{v.texto}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <figure className="quote">
          <blockquote>{EMPRESA.cita.texto}</blockquote>
          <figcaption>{EMPRESA.cita.autor}</figcaption>
        </figure>
      </div>
    </section>
  );
}
