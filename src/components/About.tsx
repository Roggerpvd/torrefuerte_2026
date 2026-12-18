import Image from "next/image";
import { SITE } from "@/data/site";
import { PORTADA } from "@/data/projects";
import { Reveal } from "./Reveal";

export function About() {
  return (
    <section id="nosotros" className="section">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">Nosotros</span>
          <h2>Ingeniería, arquitectura y construcción con ética y cumplimiento</h2>
        </Reveal>

        <div className="about-grid">
          <Reveal>
            <div className="glass about-card">
              {SITE.acerca.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <ul className="values" aria-label="Nuestros valores">
                {SITE.valores.map((v) => (
                  <li key={v} className="tag">
                    {v}
                  </li>
                ))}
              </ul>
              <blockquote className="quote">
                “{SITE.cita.texto}”<cite>— {SITE.cita.autor}</cite>
              </blockquote>
            </div>
          </Reveal>

          <Reveal delay={120} className="about-visual">
            <div className="portada">
              <Image
                src={PORTADA.src}
                alt="Portada del brochure institucional de Torre Fuerte Arquitectos e Ingenieros"
                width={PORTADA.w}
                height={PORTADA.h}
                sizes="(min-width: 980px) 360px, 80vw"
              />
            </div>
          </Reveal>
        </div>

        <Reveal>
          <p className="clients-title">También hemos trabajado con</p>
          <ul className="clients-text">
            {SITE.clientesTexto.map((c) => (
              <li key={c} className="chip" style={{ cursor: "default" }}>
                {c}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
