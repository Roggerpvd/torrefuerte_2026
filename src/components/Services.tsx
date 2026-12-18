import { Hammer, HardHat, PencilRuler } from "lucide-react";
import { GRUPOS, PROCESO } from "@/data/services";
import { Reveal } from "./Reveal";
import { ServiceChip } from "./ServiceChip";

const ICONOS = { "pencil-ruler": PencilRuler, "hard-hat": HardHat, hammer: Hammer } as const;

export function Services() {
  return (
    <>
      <section id="servicios" className="section">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Servicios</span>
            <h2>Todo lo que tu obra necesita, en un solo equipo</h2>
            <p>Elige un servicio y precargamos tu solicitud de cotización.</p>
          </Reveal>

          <div className="services-grid">
            {GRUPOS.map((g, i) => {
              const Icono = ICONOS[g.icono];
              return (
                <Reveal key={g.id} delay={i * 90}>
                  <article className="glass service-card">
                    <div className="icon-well">
                      <Icono aria-hidden="true" />
                    </div>
                    <h3>{g.titulo}</h3>
                    <p>{g.resumen}</p>
                    <ul className="service-list" aria-label={`Servicios de ${g.titulo}`}>
                      {g.items.map((s) => (
                        <li key={s.id}>
                          <ServiceChip id={s.id} label={s.label} />
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section id="proceso" className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Cómo trabajamos</span>
            <h2>De tu solicitud a la obra, en cuatro pasos</h2>
          </Reveal>
          <ol className="steps">
            {PROCESO.map((p, i) => (
              <li key={p.titulo}>
                <Reveal delay={i * 80}>
                  <div className="neu step">
                    <div className="step-num" aria-hidden="true">
                      {i + 1}
                    </div>
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
