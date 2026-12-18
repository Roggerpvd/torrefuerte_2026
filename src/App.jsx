import { useCallback, useState } from 'react';
import { ClipboardText, FileText, ShieldCheck, Timer } from '@phosphor-icons/react';
import { useTheme } from './hooks/useTheme.js';
import { useInteractivo } from './hooks/useInteractivo.js';
import { useConstruccion } from './hooks/useConstruccion.js';
import { cargarSolicitudes, eliminarSolicitud } from './lib/requests.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import Projects from './components/Projects.jsx';
import Trayectoria from './components/Trayectoria.jsx';
import About from './components/About.jsx';
import Process from './components/Process.jsx';
import QuoteForm from './components/QuoteForm.jsx';
import MyRequests from './components/MyRequests.jsx';
import Contact from './components/Contact.jsx';
import WhatsAppFab from './components/WhatsAppFab.jsx';

export default function App() {
  const { theme, alternar } = useTheme();
  const [prefill, setPrefill] = useState(null);
  const [solicitudes, setSolicitudes] = useState(cargarSolicitudes);
  const [verSolicitudes, setVerSolicitudes] = useState(false);

  const irAlFormulario = () =>
    document.getElementById('cotizar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Desde "Servicios": agrega el servicio elegido a la solicitud
  const pedirServicio = useCallback((idServicio) => {
    setPrefill({ key: Date.now(), servicios: [idServicio] });
    irAlFormulario();
  }, []);

  // Desde "Proyectos": prellena servicios, tipo de proyecto y una referencia
  const pedirSimilar = useCallback((proyecto) => {
    setPrefill({
      key: Date.now(),
      servicios: proyecto.servicios,
      tipoProyecto: proyecto.tipoProyecto,
      nota: proyecto.titulo,
    });
    setTimeout(irAlFormulario, 60);
  }, []);

  useInteractivo();
  useConstruccion();

  const refrescar = useCallback(() => setSolicitudes(cargarSolicitudes()), []);

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <Header
        theme={theme}
        onToggleTheme={alternar}
        onOpenRequests={() => setVerSolicitudes(true)}
        requestCount={solicitudes.length}
      />

      <main id="contenido">
        <Hero />
        <Services onPick={pedirServicio} />
        <Projects onCotizar={pedirSimilar} />
        <Trayectoria />
        <About />
        <Process />

        <section id="cotizar" className="section" aria-labelledby="cotizar-titulo">
          <div className="container">
            <div className="section-head">
              <h2 id="cotizar-titulo">Solicita tu cotización</h2>
              <p>Completa el formulario en tres pasos. Tarda menos de cinco minutos.</p>
            </div>

            <div className="quote-wrap">
              <aside className="quote-aside">
                <div className="help">
                  <h3>Qué pasa después</h3>
                  <ul>
                    <li>
                      <FileText size={20} weight="duotone" />
                      <span>Recibimos tu solicitud con un folio único para dar seguimiento.</span>
                    </li>
                    <li>
                      <ShieldCheck size={20} weight="duotone" />
                      <span>Un profesional revisa el alcance técnico y, si hace falta, coordina una visita.</span>
                    </li>
                    <li>
                      <Timer size={20} weight="duotone" />
                      <span>Te enviamos la cotización por el canal que prefieras.</span>
                    </li>
                  </ul>
                  <button type="button" className="btn btn--sm" onClick={() => setVerSolicitudes(true)}>
                    <ClipboardText size={16} /> Mis solicitudes ({solicitudes.length})
                  </button>
                </div>
              </aside>

              <div>
                <QuoteForm prefill={prefill} onGuardada={refrescar} />
              </div>
            </div>
          </div>
        </section>

        <Contact />
      </main>

      <WhatsAppFab />

      {verSolicitudes && (
        <MyRequests
          solicitudes={solicitudes}
          onEliminar={(folio) => setSolicitudes(eliminarSolicitud(folio))}
          onCerrar={() => setVerSolicitudes(false)}
          onNueva={() => {
            setVerSolicitudes(false);
            setTimeout(irAlFormulario, 60);
          }}
        />
      )}
    </>
  );
}
