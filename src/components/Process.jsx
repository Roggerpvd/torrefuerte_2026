import { PROCESO } from '../data/company.js';

export default function Process() {
  return (
    <section id="proceso" className="section" aria-labelledby="proceso-titulo">
      <div className="container">
        <div className="section-head">
          <h2 id="proceso-titulo">De tu solicitud a la obra, en cuatro pasos</h2>
          <p>Un proceso claro para que sepas qué sigue después de contactarnos.</p>
        </div>
        <ol className="steps">
          {PROCESO.map((p, i) => (
            <li key={p.titulo} className="step">
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
