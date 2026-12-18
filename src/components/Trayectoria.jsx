import { useEffect, useRef, useState } from 'react';
import { CLIENTES } from '../data/clients.js';
import { CIFRAS } from '../data/company.js';

function Cifra({ valor }) {
  const ref = useRef(null);
  const [n, setN] = useState(valor);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let cuadro;
    const io = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      io.disconnect();
      const inicio = performance.now();
      const paso = (t) => {
        const k = Math.min(1, Math.max(0, (t - inicio) / 900));
        setN(Math.round(valor * (1 - (1 - k) ** 3)));
        if (k < 1) cuadro = requestAnimationFrame(paso);
      };
      cuadro = requestAnimationFrame(paso);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(cuadro);
    };
  }, [valor]);

  return (
    <dd ref={ref} aria-label={String(valor)}>
      {n}
    </dd>
  );
}

export default function Trayectoria() {
  const [activo, setActivo] = useState(CLIENTES[0].id);
  const cliente = CLIENTES.find((c) => c.id === activo);

  return (
    <section id="trayectoria" className="section section--alt" aria-labelledby="tray-titulo">
      <div className="container">
        <div className="section-head">
          <h2 id="tray-titulo">Servicios ejecutados para clientes que confían en nosotros</h2>
          <p>Un resumen de las obras y servicios que hemos entregado, por cliente.</p>
        </div>

        <dl className="figures">
          {CIFRAS.map((c) => (
            <div key={c.etiqueta}>
              <dt>{c.etiqueta}</dt>
              <Cifra valor={c.valor} />
            </div>
          ))}
        </dl>

        <div className="tray">
          <div className="tray-tabs" role="tablist" aria-label="Clientes" aria-orientation="vertical">
            {CLIENTES.map((c) => (
              <button
                key={c.id}
                id={`tab-${c.id}`}
                type="button"
                role="tab"
                className="tray-tab"
                aria-selected={activo === c.id}
                aria-controls="tray-panel"
                tabIndex={activo === c.id ? 0 : -1}
                onClick={() => setActivo(c.id)}
                onKeyDown={(e) => {
                  const i = CLIENTES.findIndex((x) => x.id === activo);
                  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const n = CLIENTES[(i + 1) % CLIENTES.length].id;
                    setActivo(n);
                    document.getElementById(`tab-${n}`)?.focus();
                  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const n = CLIENTES[(i - 1 + CLIENTES.length) % CLIENTES.length].id;
                    setActivo(n);
                    document.getElementById(`tab-${n}`)?.focus();
                  }
                }}
              >
                <strong>{c.nombre}</strong>
                <span>
                  {c.obras.length} {c.obras.length === 1 ? 'servicio' : 'servicios'}
                </span>
              </button>
            ))}
          </div>

          <div
            id="tray-panel"
            className="tray-panel"
            role="tabpanel"
            aria-labelledby={`tab-${cliente.id}`}
            key={cliente.id}
          >
            <header>
              <h3>
                {cliente.nombre}
                <small>{cliente.marca}</small>
              </h3>
              {cliente.logo && cliente.mostrarLogo && (
                <span className="logo-tile">
                  <img src={cliente.logo} alt={`Logo de ${cliente.marca}`} loading="lazy" />
                </span>
              )}
            </header>
            <ul className="obras">
              {cliente.obras.map((o) => (
                <li key={o}>
                  {o}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="tray-exp">
          <strong>Experiencia del equipo en residencia y supervisión de obra:</strong> colegios,
          agencias financieras, una comisaría y una planta industrial (molino de 540 Tn/día) en
          Tacna, Moquegua, Arequipa e Ilo.
        </p>
      </div>
    </section>
  );
}
