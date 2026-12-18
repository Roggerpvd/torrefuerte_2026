import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowsClockwise,
  Copy,
  DownloadSimple,
  EnvelopeSimple,
  LockKey,
  MagnifyingGlass,
  PaperPlaneTilt,
  Phone,
  SignOut,
  Trash,
  Tray,
  WhatsappLogo,
} from '@phosphor-icons/react';
import { useTheme } from '../hooks/useTheme.js';
import Logo from '../components/Logo.jsx';
import { ThemeSwitch } from '../components/Header.jsx';
import { nombreServicio } from '../data/services.js';
import {
  CONTACTO_PREFERIDO,
  DOCUMENTOS,
  ESTADOS_INMUEBLE,
  HORARIOS,
  PLAZOS,
  PRESUPUESTOS,
  TIPOS_PROYECTO,
  nombreDe,
} from '../data/formOptions.js';
import { resumenTexto } from '../lib/requests.js';
import '../styles/panel.css';

/* ───────── Acceso al servidor ───────── */

async function api(ruta, opciones = {}) {
  try {
    const res = await fetch(`/api/admin/${ruta}`, {
      credentials: 'same-origin',
      ...opciones,
      headers: { 'Content-Type': 'application/json', ...opciones.headers },
    });
    const data = await res.json().catch(() => null);
    // Un hosting estático puede responder con la página de inicio: eso no es el servidor
    if (data === null && res.ok) return { ok: false, status: 0, data: {} };
    return { ok: res.ok, status: res.status, data: data ?? {} };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}

const fechaLarga = (iso) =>
  new Date(iso).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' });
const fechaCorta = (iso) =>
  new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
const soloDigitos = (t) => String(t ?? '').replace(/\D/g, '');
const enlaceSeguro = (u) => (/^https?:\/\//i.test(u ?? '') ? u : null);

const ORDEN_ESTADOS = ['nueva', 'revision', 'cotizada', 'cerrada', 'descartada'];

function Insignia({ estado, estados }) {
  return <span className={`pn-estado pn-estado--${estado}`}>{estados[estado] ?? estado}</span>;
}

/* ───────── Ingreso ───────── */

function Ingreso({ onEntrar, theme, alternar }) {
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError('');
    const r = await api('login', { method: 'POST', body: JSON.stringify({ clave }) });
    setEnviando(false);
    if (r.ok) return onEntrar();
    setClave('');
    setError(
      r.status === 401 || r.status === 429
        ? r.data.error || 'No se pudo ingresar.'
        : 'No se pudo conectar con el servidor. ¿Está corriendo «npm run server»?',
    );
  };

  return (
    <main className="pn-login">
      <div className="pn-login-theme">
        <ThemeSwitch theme={theme} onToggle={alternar} />
      </div>
      <form className="pn-card pn-login-card" onSubmit={enviar}>
        <Logo width="48" height="48" />
        <h1>Panel de administración</h1>
        <p>Torre Fuerte Arquitectos e Ingenieros</p>
        <label htmlFor="clave">Clave de acceso</label>
        <input
          id="clave"
          className="pn-input"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'clave-error' : undefined}
        />
        {error && (
          <p id="clave-error" className="pn-error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn--primary btn--block" disabled={enviando || !clave}>
          <LockKey size={18} /> {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </main>
  );
}

/* ───────── Detalle de una solicitud ───────── */

function Dato({ etiqueta, children }) {
  if (children === undefined || children === null || children === '') return null;
  return (
    <div>
      <dt>{etiqueta}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Detalle({ s, estados, onCambiar, onNota, onEliminar, onVolver }) {
  const [nota, setNota] = useState('');
  const [confirmar, setConfirmar] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    setNota('');
    setConfirmar(false);
    setCopiado(false);
  }, [s.folio]);

  const digitos = soloDigitos(s.telefono);
  const wa = `https://wa.me/${digitos}?text=${encodeURIComponent(
    `Hola ${s.nombre.split(' ')[0]}, te escribimos de Torre Fuerte Arquitectos e Ingenieros por tu solicitud ${s.folio}.`,
  )}`;
  const ubicacion = [s.direccion, s.distrito, s.provincia, s.departamento].filter(Boolean).join(', ');
  const enlace = enlaceSeguro(s.enlace);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(resumenTexto(s));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      /* sin permiso de portapapeles */
    }
  };

  return (
    <article className="pn-detalle pn-card" aria-label={`Solicitud ${s.folio}`}>
      <button type="button" className="btn btn--ghost btn--sm pn-volver" onClick={onVolver}>
        <ArrowLeft size={16} /> Volver a la lista
      </button>

      <header className="pn-det-head">
        <div>
          <h2>{s.nombre}</h2>
          <p>
            {s.folio} · {fechaLarga(s.creada)}
          </p>
        </div>
        <Insignia estado={s.estado} estados={estados} />
      </header>

      <div className="pn-acciones">
        <a className="btn btn--primary btn--sm" href={wa} target="_blank" rel="noopener noreferrer">
          <WhatsappLogo size={17} /> WhatsApp
        </a>
        <a className="btn btn--sm" href={`tel:+${digitos}`}>
          <Phone size={17} /> Llamar
        </a>
        <a
          className="btn btn--sm"
          href={`mailto:${s.correo}?subject=${encodeURIComponent(`Tu solicitud ${s.folio} – Torre Fuerte`)}`}
        >
          <EnvelopeSimple size={17} /> Correo
        </a>
        <button type="button" className="btn btn--sm" onClick={copiar}>
          <Copy size={17} /> {copiado ? '¡Copiado!' : 'Copiar resumen'}
        </button>
      </div>

      <section aria-labelledby="pn-estado-t">
        <h3 id="pn-estado-t">Estado</h3>
        <div className="pn-seg" role="group" aria-label="Cambiar estado">
          {ORDEN_ESTADOS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={s.estado === id}
              className={`pn-estado--${id}`}
              onClick={() => s.estado !== id && onCambiar(s.folio, id)}
            >
              {estados[id] ?? id}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3>Contacto</h3>
        <dl className="pn-dl">
          <Dato etiqueta="Teléfono">{s.telefono}</Dato>
          <Dato etiqueta="Correo">{s.correo}</Dato>
          <Dato etiqueta="DNI / RUC">{s.documento}</Dato>
          <Dato etiqueta="Empresa">{s.empresa}</Dato>
          <Dato etiqueta="Prefiere">
            {nombreDe(CONTACTO_PREFERIDO, s.contactoPreferido)} · {nombreDe(HORARIOS, s.horario)}
          </Dato>
        </dl>
      </section>

      <section>
        <h3>Proyecto</h3>
        <dl className="pn-dl">
          <Dato etiqueta="Servicios">{(s.servicios ?? []).map(nombreServicio).join('; ')}</Dato>
          <Dato etiqueta="Tipo">{nombreDe(TIPOS_PROYECTO, s.tipoProyecto)}</Dato>
          <Dato etiqueta="Estado del inmueble">{nombreDe(ESTADOS_INMUEBLE, s.estadoInmueble)}</Dato>
          <Dato etiqueta="Ubicación">{ubicacion}</Dato>
          <Dato etiqueta="Área de terreno">{s.areaTerreno && `${s.areaTerreno} m²`}</Dato>
          <Dato etiqueta="Área a intervenir">{s.areaConstruida && `${s.areaConstruida} m²`}</Dato>
          <Dato etiqueta="Pisos">{s.pisos}</Dato>
          <Dato etiqueta="Documentos">
            {(s.documentos ?? []).map((d) => nombreDe(DOCUMENTOS, d)).join(', ')}
          </Dato>
        </dl>
      </section>

      <section>
        <h3>Alcance y plazos</h3>
        <dl className="pn-dl">
          <Dato etiqueta="Presupuesto">{nombreDe(PRESUPUESTOS, s.presupuesto)}</Dato>
          <Dato etiqueta="Plazo">{nombreDe(PLAZOS, s.plazo)}</Dato>
          <Dato etiqueta="Inicio deseado">{s.inicio}</Dato>
          <Dato etiqueta="Visita técnica">{s.visitaTecnica ? 'La requiere' : 'No por ahora'}</Dato>
          <Dato etiqueta="Planos / fotos">
            {enlace && (
              <a href={enlace} target="_blank" rel="noopener noreferrer">
                {enlace}
              </a>
            )}
          </Dato>
        </dl>
        <p className="pn-desc">{s.descripcion}</p>
      </section>

      <section>
        <h3>Notas internas</h3>
        {s.notas.length > 0 && (
          <ul className="pn-notas">
            {s.notas.map((n) => (
              <li key={n.id}>
                <p>{n.texto}</p>
                <small>{fechaLarga(n.fecha)}</small>
              </li>
            ))}
          </ul>
        )}
        <form
          className="pn-nota-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!nota.trim()) return;
            onNota(s.folio, nota.trim());
            setNota('');
          }}
        >
          <textarea
            className="pn-input"
            rows={2}
            maxLength={1000}
            placeholder="Ej.: Llamé, visita acordada para el jueves."
            aria-label="Nueva nota"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
          />
          <button className="btn btn--sm" disabled={!nota.trim()}>
            <PaperPlaneTilt size={16} /> Agregar nota
          </button>
        </form>
      </section>

      <section>
        <h3>Historial</h3>
        <ol className="pn-hist">
          {[...s.historial].reverse().map((h, i) => (
            <li key={i}>
              <b>{estados[h.estado] ?? h.estado}</b> <span>{fechaLarga(h.fecha)}</span>
            </li>
          ))}
        </ol>
      </section>

      <footer className="pn-peligro">
        {confirmar ? (
          <>
            <span>¿Eliminar definitivamente esta solicitud?</span>
            <button type="button" className="btn btn--sm pn-btn-peligro" onClick={() => onEliminar(s.folio)}>
              <Trash size={16} /> Sí, eliminar
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmar(false)}>
              Cancelar
            </button>
          </>
        ) : (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmar(true)}>
            <Trash size={16} /> Eliminar solicitud
          </button>
        )}
      </footer>
    </article>
  );
}

/* ───────── Panel ───────── */

function Panel({ onSalir, theme, alternar }) {
  const [lista, setLista] = useState(null);
  const [estados, setEstados] = useState({});
  const [filtro, setFiltro] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [folio, setFolio] = useState(null);
  const [aviso, setAviso] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    const r = await api('solicitudes');
    setCargando(false);
    if (r.status === 401) return onSalir();
    if (!r.ok) return setAviso('No se pudo actualizar la lista.');
    setAviso('');
    setLista(r.data.solicitudes);
    setEstados(r.data.estados);
  }, [onSalir]);

  useEffect(() => {
    cargar();
    const id = setInterval(cargar, 45000);
    return () => clearInterval(id);
  }, [cargar]);

  const nuevas = lista?.filter((s) => s.estado === 'nueva').length ?? 0;
  useEffect(() => {
    document.title = `${nuevas ? `(${nuevas}) ` : ''}Panel · Torre Fuerte`;
  }, [nuevas]);

  const conteo = useMemo(() => {
    const c = { todas: lista?.length ?? 0 };
    ORDEN_ESTADOS.forEach((id) => (c[id] = lista?.filter((s) => s.estado === id).length ?? 0));
    return c;
  }, [lista]);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (lista ?? []).filter((s) => {
      if (filtro !== 'todas' && s.estado !== filtro) return false;
      if (!q) return true;
      return [s.folio, s.nombre, s.empresa, s.telefono, s.correo, s.distrito, s.descripcion]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [lista, filtro, busqueda]);

  const actual = lista?.find((s) => s.folio === folio) ?? null;

  const aplicar = (s) => setLista((l) => l.map((x) => (x.folio === s.folio ? s : x)));
  const cambiar = async (f, estado) => {
    const r = await api(`solicitudes/${f}`, { method: 'PATCH', body: JSON.stringify({ estado }) });
    r.ok ? aplicar(r.data.solicitud) : setAviso(r.data.error || 'No se pudo guardar.');
  };
  const agregarNota = async (f, nota) => {
    const r = await api(`solicitudes/${f}`, { method: 'PATCH', body: JSON.stringify({ nota }) });
    r.ok ? aplicar(r.data.solicitud) : setAviso(r.data.error || 'No se pudo guardar.');
  };
  const eliminar = async (f) => {
    const r = await api(`solicitudes/${f}`, { method: 'DELETE' });
    if (!r.ok) return setAviso(r.data.error || 'No se pudo eliminar.');
    setLista((l) => l.filter((x) => x.folio !== f));
    setFolio(null);
  };
  const salir = async () => {
    await api('logout', { method: 'POST' });
    onSalir();
  };

  return (
    <div className={`pn${actual ? ' pn--detalle' : ''}`}>
      <header className="pn-top">
        <div className="pn-marca">
          <Logo width="36" height="36" />
          <div>
            <strong>Panel de administración</strong>
            <span>Torre Fuerte · Solicitudes de cotización</span>
          </div>
        </div>
        <div className="pn-top-acciones">
          <button
            type="button"
            className="icon-btn"
            onClick={cargar}
            aria-label="Actualizar lista"
            title="Actualizar"
            data-cargando={cargando}
          >
            <ArrowsClockwise size={19} />
          </button>
          <a className="icon-btn" href="/api/admin/solicitudes.csv" aria-label="Descargar CSV" title="Descargar CSV (Excel)">
            <DownloadSimple size={19} />
          </a>
          <ThemeSwitch theme={theme} onToggle={alternar} />
          <button type="button" className="btn btn--sm" onClick={salir}>
            <SignOut size={17} /> Salir
          </button>
        </div>
      </header>

      {aviso && (
        <p className="pn-aviso" role="alert">
          {aviso}
        </p>
      )}

      <div className="pn-filtros" role="group" aria-label="Filtrar por estado">
        {[['todas', 'Todas'], ...ORDEN_ESTADOS.map((id) => [id, estados[id] ?? id])].map(([id, nombre]) => (
          <button key={id} type="button" className="chip" aria-pressed={filtro === id} onClick={() => setFiltro(id)}>
            {nombre}
            <span className="count">{conteo[id]}</span>
          </button>
        ))}
      </div>

      <div className="pn-cuerpo">
        <section className="pn-lista pn-card" aria-label="Solicitudes">
          <label className="pn-buscar">
            <MagnifyingGlass size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar por nombre, folio, teléfono, distrito…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar solicitudes"
            />
          </label>

          {lista === null ? (
            <p className="pn-vacio">Cargando…</p>
          ) : visibles.length === 0 ? (
            <div className="pn-vacio">
              <Tray size={44} weight="duotone" />
              <p>{lista.length === 0 ? 'Aún no llegan solicitudes.' : 'Nada coincide con tu búsqueda.'}</p>
            </div>
          ) : (
            <ul>
              {visibles.map((s) => (
                <li key={s.folio}>
                  <button
                    type="button"
                    className="pn-fila"
                    aria-current={s.folio === folio}
                    data-nueva={s.estado === 'nueva'}
                    onClick={() => setFolio(s.folio)}
                  >
                    <span className="pn-fila-top">
                      <b>{s.nombre}</b>
                      <time dateTime={s.creada}>{fechaCorta(s.creada)}</time>
                    </span>
                    <span className="pn-fila-serv">
                      {(s.servicios ?? []).slice(0, 2).map(nombreServicio).join(' · ')}
                      {(s.servicios?.length ?? 0) > 2 && ` +${s.servicios.length - 2}`}
                    </span>
                    <span className="pn-fila-pie">
                      <span>
                        {s.folio} · {s.distrito}
                      </span>
                      <Insignia estado={s.estado} estados={estados} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {actual ? (
          <Detalle
            s={actual}
            estados={estados}
            onCambiar={cambiar}
            onNota={agregarNota}
            onEliminar={eliminar}
            onVolver={() => setFolio(null)}
          />
        ) : (
          <div className="pn-card pn-elige">
            <Tray size={48} weight="duotone" />
            <p>Elige una solicitud para ver el detalle, cambiar su estado o responder al cliente.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────── Raíz ───────── */

export default function Admin() {
  const { theme, alternar } = useTheme();
  const [sesion, setSesion] = useState('verificando'); // verificando | si | no

  useEffect(() => {
    document.title = 'Panel · Torre Fuerte';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    api('me').then((r) => setSesion(r.ok ? 'si' : 'no'));
    return () => meta.remove();
  }, []);

  const salir = useCallback(() => setSesion('no'), []);

  if (sesion === 'verificando') return <p className="pn-cargando">Cargando…</p>;
  if (sesion === 'no') return <Ingreso onEntrar={() => setSesion('si')} theme={theme} alternar={alternar} />;
  return <Panel onSalir={salir} theme={theme} alternar={alternar} />;
}
