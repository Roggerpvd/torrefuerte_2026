import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle, Copy, EnvelopeSimple, Info, PaperPlaneTilt, WarningCircle, WhatsappLogo } from '@phosphor-icons/react';
import { EMPRESA } from '../data/company.js';
import { AREAS, nombreServicio } from '../data/services.js';
import {
  CONTACTO_PREFERIDO,
  DEPARTAMENTOS,
  DOCUMENTOS,
  ESTADOS_INMUEBLE,
  HORARIOS,
  PLAZOS,
  PRESUPUESTOS,
  TIPOS_PROYECTO,
  nombreDe,
} from '../data/formOptions.js';
import {
  normalizarTelefono,
  registrarSolicitud,
  resumenTexto,
  urlCorreo,
  urlWhatsapp,
  validarPaso,
} from '../lib/requests.js';

const VACIO = {
  nombre: '',
  documento: '',
  empresa: '',
  telefono: '',
  correo: '',
  contactoPreferido: 'whatsapp',
  horario: 'cualquiera',
  servicios: [],
  tipoProyecto: '',
  estadoInmueble: '',
  departamento: 'Tacna',
  provincia: '',
  distrito: '',
  direccion: '',
  areaTerreno: '',
  areaConstruida: '',
  pisos: '',
  documentos: [],
  presupuesto: 'definir',
  plazo: '1-3',
  inicio: '',
  visitaTecnica: false,
  enlace: '',
  descripcion: '',
  acepta: false,
};

const PASOS = ['Tus datos', 'El proyecto', 'Alcance y plazos'];

function Campo({ id, label, opcional, error, hint, completo, children }) {
  return (
    <div className={`field${completo ? ' field--full' : ''}${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label} {opcional && <span className="opt">(opcional)</span>}
      </label>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && (
        <span className="error" id={`${id}-err`} role="alert">
          <WarningCircle size={14} /> {error}
        </span>
      )}
    </div>
  );
}

export default function QuoteForm({ prefill, onGuardada }) {
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [paso, setPaso] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(null);
  const [aviso, setAviso] = useState('');
  const [copiado, setCopiado] = useState(false);
  const cardRef = useRef(null);
  const hoy = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Prellenado desde "Servicios" o "Proyectos"
  useEffect(() => {
    if (!prefill) return;
    setEnviada(null);
    setDatos((d) => ({
      ...d,
      servicios: [...new Set([...d.servicios, ...(prefill.servicios ?? [])])],
      tipoProyecto: d.tipoProyecto || prefill.tipoProyecto || '',
      descripcion:
        d.descripcion || (prefill.nota ? `Me interesa un proyecto similar a: ${prefill.nota}.\n` : ''),
    }));
    setErrores({});
    setAviso(
      prefill.servicios?.length
        ? `Agregado a tu solicitud: ${prefill.servicios.map(nombreServicio).join(', ')}`
        : '',
    );
  }, [prefill]);

  const set = (e) => {
    const { name, value } = e.target;
    setDatos((d) => ({ ...d, [name]: value }));
    if (errores[name]) setErrores((er) => ({ ...er, [name]: undefined }));
  };
  const alternar = (campo, id) =>
    setDatos((d) => ({
      ...d,
      [campo]: d[campo].includes(id) ? d[campo].filter((x) => x !== id) : [...d[campo], id],
    }));

  const ip = (name) => ({
    id: name,
    name,
    value: datos[name],
    onChange: set,
    'aria-invalid': errores[name] ? 'true' : undefined,
    'aria-describedby': errores[name] ? `${name}-err` : undefined,
  });

  const enfocarError = () =>
    requestAnimationFrame(() => {
      const el = cardRef.current?.querySelector('[aria-invalid="true"], .has-error input');
      el?.focus();
    });

  const subirAlFormulario = () =>
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const siguiente = () => {
    const e = validarPaso(paso, datos);
    setErrores(e);
    if (Object.keys(e).length) return enfocarError();
    setPaso((p) => p + 1);
    subirAlFormulario();
  };
  const anterior = () => {
    setPaso((p) => Math.max(0, p - 1));
    subirAlFormulario();
  };

  const enviar = async (ev) => {
    ev.preventDefault();
    if (paso < 2) return siguiente();
    const e = validarPaso(2, datos);
    setErrores(e);
    if (Object.keys(e).length) return enfocarError();

    setEnviando(true);
    const solicitud = await registrarSolicitud({
      ...datos,
      nombre: datos.nombre.trim(),
      telefono: normalizarTelefono(datos.telefono),
      correo: datos.correo.trim(),
      descripcion: datos.descripcion.trim(),
    });
    setEnviando(false);
    setEnviada(solicitud);
    onGuardada?.();
    subirAlFormulario();
  };

  const nueva = () => {
    setDatos(VACIO);
    setErrores({});
    setPaso(0);
    setEnviada(null);
    setAviso('');
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(resumenTexto(enviada));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      /* portapapeles no disponible */
    }
  };

  /* ───────── Vista de confirmación ───────── */
  if (enviada) {
    const ubic = [enviada.distrito, enviada.provincia, enviada.departamento].filter(Boolean).join(', ');
    return (
      <div className="form-card" ref={cardRef}>
        <div className="done">
          <span className="done-icon">
            <Check size={42} weight="bold" />
          </span>
          <h3>¡Solicitud registrada!</h3>
          <div className="folio">
            <small>Tu folio</small>
            <b>{enviada.folio}</b>
          </div>
          <p>
            Gracias, {enviada.nombre.split(' ')[0]}. Con estos datos nuestro equipo técnico podrá
            evaluar tu proyecto.
          </p>

          {enviada.envio === 'servidor' ? (
            <div className="notice">
              <CheckCircle size={18} />
              <span>Tu solicitud fue enviada a Torre Fuerte. Te contactaremos por tu canal preferido.</span>
            </div>
          ) : (
            <div className="notice">
              <Info size={18} />
              <span>
                <strong>Último paso:</strong> envía el resumen al equipo por WhatsApp o correo para
                que lo reciba de inmediato. Tu solicitud también queda guardada en «Mis solicitudes»
                de este dispositivo.
              </span>
            </div>
          )}

          <div className="done-actions">
            <a className="btn btn--primary" href={urlWhatsapp(enviada)} target="_blank" rel="noopener noreferrer">
              <WhatsappLogo size={18} /> Enviar por WhatsApp
            </a>
            <a className="btn" href={urlCorreo(enviada)}>
              <EnvelopeSimple size={18} /> Enviar por correo
            </a>
            <button type="button" className="btn" onClick={copiar}>
              <Copy size={18} /> {copiado ? '¡Copiado!' : 'Copiar resumen'}
            </button>
          </div>

          <dl className="summary">
            <div>
              <dt>Servicios</dt>
              <dd>{enviada.servicios.map(nombreServicio).join(', ')}</dd>
            </div>
            <div>
              <dt>Tipo de proyecto</dt>
              <dd>{nombreDe(TIPOS_PROYECTO, enviada.tipoProyecto)}</dd>
            </div>
            <div>
              <dt>Ubicación</dt>
              <dd>{ubic}</dd>
            </div>
            <div>
              <dt>Plazo deseado</dt>
              <dd>{nombreDe(PLAZOS, enviada.plazo)}</dd>
            </div>
            <div>
              <dt>Contacto</dt>
              <dd>
                {enviada.telefono} · {nombreDe(CONTACTO_PREFERIDO, enviada.contactoPreferido)}
              </dd>
            </div>
          </dl>

          <button type="button" className="btn btn--ghost btn--sm" onClick={nueva}>
            Hacer otra solicitud
          </button>
        </div>
      </div>
    );
  }

  /* ───────── Formulario ───────── */
  return (
    <form className="form-card" ref={cardRef} onSubmit={enviar} noValidate>
      <ol className="stepper" aria-label="Progreso del formulario">
        {PASOS.map((t, i) => (
          <li
            key={t}
            className={i === paso ? 'is-current' : i < paso ? 'is-done' : ''}
            aria-current={i === paso ? 'step' : undefined}
          >
            <span className="n">{i < paso ? <Check size={15} weight="bold" /> : i + 1}</span>
            <span className="t">{t}</span>
          </li>
        ))}
      </ol>

      {aviso && (
        <div className="notice" style={{ marginBottom: 22 }} role="status">
          <CheckCircle size={18} />
          <span>{aviso}</span>
        </div>
      )}

      {/* PASO 1 */}
      {paso === 0 && (
        <>
          <div className="step-title">
            <h3>¿Cómo podemos contactarte?</h3>
            <p>Usaremos estos datos solo para responder tu solicitud.</p>
          </div>
          <div className="fields">
            <Campo id="nombre" label="Nombre completo" error={errores.nombre} completo>
              <input
                className="input"
                {...ip('nombre')}
                autoComplete="name"
                placeholder="Ej. María Quispe Mamani"
              />
            </Campo>
            <Campo id="telefono" label="Celular / WhatsApp" error={errores.telefono}>
              <input
                className="input"
                {...ip('telefono')}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="9XX XXX XXX"
              />
            </Campo>
            <Campo id="correo" label="Correo electrónico" error={errores.correo}>
              <input
                className="input"
                {...ip('correo')}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
              />
            </Campo>
            <Campo
              id="documento"
              label="DNI o RUC"
              opcional
              error={errores.documento}
              hint="Necesario para emitir la cotización a tu nombre o empresa."
            >
              <input
                className="input"
                {...ip('documento')}
                inputMode="numeric"
                maxLength={11}
                placeholder="8 u 11 dígitos"
              />
            </Campo>
            <Campo id="empresa" label="Empresa o institución" opcional>
              <input className="input" {...ip('empresa')} autoComplete="organization" />
            </Campo>
            <fieldset className="field">
              <legend>¿Cómo prefieres que te contactemos?</legend>
              <div className="pick-group">
                {CONTACTO_PREFERIDO.map((o) => (
                  <label className="pick" key={o.id}>
                    <input
                      type="radio"
                      name="contactoPreferido"
                      value={o.id}
                      checked={datos.contactoPreferido === o.id}
                      onChange={set}
                    />
                    <span>
                      <Check size={15} /> {o.nombre}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="field">
              <legend>Mejor horario</legend>
              <div className="pick-group">
                {HORARIOS.map((o) => (
                  <label className="pick" key={o.id}>
                    <input
                      type="radio"
                      name="horario"
                      value={o.id}
                      checked={datos.horario === o.id}
                      onChange={set}
                    />
                    <span>
                      <Check size={15} /> {o.nombre}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </>
      )}

      {/* PASO 2 */}
      {paso === 1 && (
        <>
          <div className="step-title">
            <h3>Cuéntanos sobre el proyecto</h3>
            <p>Mientras más datos técnicos nos des, más precisa será la cotización.</p>
          </div>
          <div className="fields">
            <fieldset className={`field field--full${errores.servicios ? ' has-error' : ''}`}>
              <legend>¿Qué servicios necesitas?</legend>
              {AREAS.map((a) => (
                <div className="area-group" key={a.id}>
                  <span className="area-label">{a.titulo}</span>
                  <div className="pick-group">
                    {a.items.map((s) => (
                      <label className="pick" key={s.id}>
                        <input
                          type="checkbox"
                          checked={datos.servicios.includes(s.id)}
                          onChange={() => {
                            alternar('servicios', s.id);
                            setErrores((er) => ({ ...er, servicios: undefined }));
                          }}
                        />
                        <span>
                          <Check size={15} /> {s.nombre}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              {errores.servicios && (
                <span className="error" role="alert" aria-invalid="true" tabIndex={-1} style={{ marginTop: 10 }}>
                  <WarningCircle size={14} /> {errores.servicios}
                </span>
              )}
            </fieldset>

            <Campo id="tipoProyecto" label="Tipo de proyecto" error={errores.tipoProyecto}>
              <select className="select" {...ip('tipoProyecto')}>
                <option value="">Selecciona…</option>
                {TIPOS_PROYECTO.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nombre}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo id="estadoInmueble" label="Estado actual" opcional>
              <select className="select" {...ip('estadoInmueble')}>
                <option value="">Selecciona…</option>
                {ESTADOS_INMUEBLE.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nombre}
                  </option>
                ))}
              </select>
            </Campo>

            <Campo id="departamento" label="Departamento">
              <select className="select" {...ip('departamento')}>
                {DEPARTAMENTOS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Campo>
            <Campo id="provincia" label="Provincia" opcional>
              <input className="input" {...ip('provincia')} placeholder="Ej. Tacna" />
            </Campo>
            <Campo id="distrito" label="Distrito / localidad" error={errores.distrito}>
              <input className="input" {...ip('distrito')} placeholder="Ej. Pocollay" />
            </Campo>
            <Campo id="direccion" label="Dirección o referencia" opcional>
              <input className="input" {...ip('direccion')} placeholder="Calle, mz/lote, referencia" />
            </Campo>

            <Campo id="areaTerreno" label="Área del terreno" opcional>
              <div className="input-affix">
                <input className="input" {...ip('areaTerreno')} type="number" inputMode="decimal" min="0" placeholder="0" />
                <span>m²</span>
              </div>
            </Campo>
            <Campo id="areaConstruida" label="Área a construir / intervenir" opcional>
              <div className="input-affix">
                <input className="input" {...ip('areaConstruida')} type="number" inputMode="decimal" min="0" placeholder="0" />
                <span>m²</span>
              </div>
            </Campo>
            <Campo id="pisos" label="Número de pisos" opcional>
              <select className="select" {...ip('pisos')}>
                <option value="">Selecciona…</option>
                {['1', '2', '3', '4', '5 o más'].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </Campo>

            <fieldset className="field field--full">
              <legend>
                Documentos con los que ya cuentas <span className="opt">(opcional)</span>
              </legend>
              <div className="pick-group">
                {DOCUMENTOS.map((o) => (
                  <label className="pick" key={o.id}>
                    <input
                      type="checkbox"
                      checked={datos.documentos.includes(o.id)}
                      onChange={() => alternar('documentos', o.id)}
                    />
                    <span>
                      <Check size={15} /> {o.nombre}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </>
      )}

      {/* PASO 3 */}
      {paso === 2 && (
        <>
          <div className="step-title">
            <h3>Alcance, plazos y presupuesto</h3>
            <p>Un rango referencial nos ayuda a proponerte la solución más adecuada.</p>
          </div>
          <div className="fields">
            <Campo id="presupuesto" label="Presupuesto referencial" opcional>
              <select className="select" {...ip('presupuesto')}>
                {PRESUPUESTOS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nombre}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo id="plazo" label="Plazo deseado">
              <select className="select" {...ip('plazo')}>
                {PLAZOS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nombre}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo id="inicio" label="Fecha estimada de inicio" opcional>
              <input className="input" {...ip('inicio')} type="date" min={hoy} />
            </Campo>
            <Campo id="enlace" label="Enlace a planos o fotos" opcional hint="Google Drive, WeTransfer, etc.">
              <input className="input" {...ip('enlace')} type="url" inputMode="url" placeholder="https://" />
            </Campo>

            <div className="field field--full">
              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={datos.visitaTecnica}
                  onChange={(e) => setDatos((d) => ({ ...d, visitaTecnica: e.target.checked }))}
                />
                <span className="sw" aria-hidden="true" />
                <span>
                  <strong>Requiero una visita técnica</strong>
                  <small>Coordinaremos una visita al terreno u obra para evaluar el alcance.</small>
                </span>
              </label>
            </div>

            <Campo id="descripcion" label="Describe lo que necesitas" error={errores.descripcion} completo>
              <textarea
                className="textarea"
                {...ip('descripcion')}
                placeholder="Ej. Quiero construir una vivienda de 2 pisos en un terreno de 120 m² con cochera y terraza…"
              />
            </Campo>

            <div className={`field field--full${errores.acepta ? ' has-error' : ''}`}>
              <label className="consent">
                <input
                  type="checkbox"
                  checked={datos.acepta}
                  aria-invalid={errores.acepta ? 'true' : undefined}
                  onChange={(e) => {
                    setDatos((d) => ({ ...d, acepta: e.target.checked }));
                    setErrores((er) => ({ ...er, acepta: undefined }));
                  }}
                />
                <span>
                  Autorizo a {EMPRESA.razonSocial} a usar mis datos personales para atender esta
                  solicitud y contactarme sobre ella.
                </span>
              </label>
              {errores.acepta && (
                <span className="error" role="alert">
                  <WarningCircle size={14} /> {errores.acepta}
                </span>
              )}
            </div>
          </div>
        </>
      )}

      <div className="form-nav">
        {paso > 0 && (
          <button type="button" className="btn" onClick={anterior}>
            <ArrowLeft size={18} /> Anterior
          </button>
        )}
        {paso < 2 ? (
          <button type="button" className="btn btn--primary" onClick={siguiente}>
            Siguiente <ArrowRight size={18} />
          </button>
        ) : (
          <button type="submit" className="btn btn--primary" disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar solicitud'} <PaperPlaneTilt size={18} />
          </button>
        )}
      </div>
    </form>
  );
}

