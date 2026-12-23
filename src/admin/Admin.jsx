import { useCallback, useEffect, useRef, useState } from 'react';
import PaginaWeb from './PaginaWeb.jsx';
import { nombreServicio } from '../data/services.js';
import '../styles/panel.css';

const VISTAS = [
  { id: 'solicitudes', nombre: 'Solicitudes', estados: ['nueva', 'contactada', 'cotizada', 'descartada'] },
  { id: 'proyectos', nombre: 'Proyectos concretados', estados: ['concretada'] },
  { id: 'finalizados', nombre: 'Finalizados', estados: ['finalizada'] },
];
const soles = (n) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(n);

async function api(ruta, opciones = {}) {
  const res = await fetch(`/api/admin/${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json' },
    body: opciones.body && JSON.stringify(opciones.body),
  });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(datos.error || 'Sin conexión con el servidor.'), { status: res.status });
  return datos;
}

let audio;
const activarAudio = () => {
  audio ??= new AudioContext();
  audio.resume();
};
function sonar() {
  if (!audio) return;
  [0, 0.25, 0.5].forEach((t, i) => {
    const osc = audio.createOscillator();
    const vol = audio.createGain();
    osc.frequency.value = [880, 1100, 1320][i];
    vol.gain.setValueAtTime(0.4, audio.currentTime + t);
    vol.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + t + 0.22);
    osc.connect(vol).connect(audio.destination);
    osc.start(audio.currentTime + t);
    osc.stop(audio.currentTime + t + 0.23);
  });
}

async function suscribir() {
  if (!('PushManager' in window)) throw new Error('Este navegador no admite avisos. En iPhone, agrega el panel a la pantalla de inicio y ábrelo desde ahí.');
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Permite las notificaciones en el navegador.');
  const { clave } = await api('push');
  if (!clave) throw new Error('Faltan las claves VAPID en el servidor.');
  await navigator.serviceWorker.register('/sw.js');
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: clave }));
  await api('push', { method: 'POST', body: sub.toJSON() });
}

function Tarjeta({ s, estados, guardar, borrar }) {
  const [monto, setMonto] = useState(s.monto ?? '');
  const [nota, setNota] = useState('');
  const tel = s.telefono.replace(/\D/g, '');
  const saludo = encodeURIComponent(`Hola ${s.nombre}, le saluda Torre Fuerte por su solicitud ${s.folio}.`);
  return (
    <article className="tarjeta">
      <header>
        <strong>{s.nombre}</strong>
        <small>{s.folio} · {new Date(s.creada).toLocaleString('es-PE')}</small>
      </header>
      <p>{(s.servicios ?? []).map(nombreServicio).join(', ')} · {s.distrito}</p>
      <p>{s.descripcion}</p>
      {s.monto != null && <p><strong>Cotización: {soles(s.monto)}</strong></p>}
      <div className="fila">
        <a className="btn btn--primary btn--sm" href={`https://wa.me/${tel}?text=${saludo}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="btn btn--sm" href={`tel:+${tel}`}>Llamar</a>
        {s.correo && <a className="btn btn--sm" href={`mailto:${s.correo}`}>Correo</a>}
      </div>
      <div className="fila">
        <label>Estado
          <select className="select" value={s.estado} onChange={(e) => guardar(s.folio, { estado: e.target.value })}>
            {Object.entries(estados).map(([id, n]) => <option key={id} value={id}>{n}</option>)}
          </select>
        </label>
        <label>Monto (S/)
          <input className="input" type="number" min="0" step="0.01" inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} />
        </label>
        <button className="btn btn--sm" onClick={() => guardar(s.folio, { monto: monto === '' ? null : Number(monto) })}>Guardar monto</button>
      </div>
      <details>
        <summary>Notas ({s.notas?.length ?? 0}) y eliminar</summary>
        {s.notas?.map((n) => <p key={n.id}>{n.texto}</p>)}
        <div className="fila">
          <input className="input" aria-label="Nueva nota" value={nota} onChange={(e) => setNota(e.target.value)} />
          <button className="btn btn--sm" onClick={() => { guardar(s.folio, { nota }); setNota(''); }}>Agregar</button>
          <button className="btn btn--sm" onClick={() => borrar(s.folio)}>Eliminar</button>
        </div>
      </details>
    </article>
  );
}

export default function Admin() {
  const [dentro, setDentro] = useState(null);
  const [clave, setClave] = useState('');
  const [lista, setLista] = useState([]);
  const [estados, setEstados] = useState({});
  const [vista, setVista] = useState('solicitudes');
  const [error, setError] = useState('');
  const [avisos, setAvisos] = useState(false);
  const [porBorrar, setPorBorrar] = useState(null);
  const vistos = useRef(null);
  const [seccion, setSeccion] = useState('cotizaciones');

  const cargar = useCallback(async () => {
    try {
      const d = await api('solicitudes');
      if (vistos.current && d.solicitudes.some((s) => !vistos.current.has(s.folio))) sonar();
      vistos.current = new Set(d.solicitudes.map((s) => s.folio));
      setLista(d.solicitudes);
      setEstados(d.estados);
      setDentro(true);
      setError('');
    } catch (e) {
      if (e.status === 401) setDentro(false);
      else setError(e.message);
    }
  }, []);

  useEffect(() => {
    document.title = 'Panel | Torre Fuerte';
    const m = document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'manifest', href: '/panel.webmanifest' }));
    cargar();
    navigator.serviceWorker?.addEventListener('message', cargar);
    document.addEventListener('pointerdown', activarAudio);
    return () => {
      m.remove();
      navigator.serviceWorker?.removeEventListener('message', cargar);
      document.removeEventListener('pointerdown', activarAudio);
    };
  }, [cargar]);

  useEffect(() => {
    if (!dentro) return undefined;
    const t = setInterval(cargar, 30000);
    return () => clearInterval(t);
  }, [dentro, cargar]);

  const intentar = async (fn) => {
    try {
      await fn();
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  const guardar = (folio, body) => intentar(async () => { await api(`solicitudes/${folio}`, { method: 'PATCH', body }); await cargar(); });

  if (!dentro) {
    return (
      <main className="panel">
        <form onSubmit={(e) => { e.preventDefault(); intentar(async () => { await api('login', { method: 'POST', body: { clave } }); setClave(''); await cargar(); }); }}>
          <h1>Panel Torre Fuerte</h1>
          <label>Clave
            <input className="input" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
          </label>
          <button className="btn btn--primary">Ingresar</button>
          {error && <p role="alert">{error}</p>}
        </form>
      </main>
    );
  }

  const de = (v) => lista.filter((s) => v.estados.includes(s.estado));
  const actual = VISTAS.find((v) => v.id === vista);
  return (
    <main className="panel">
      <div className="fila">
        <h1>Panel Torre Fuerte</h1>
        <button className="btn btn--primary btn--sm" onClick={() => intentar(async () => { activarAudio(); await suscribir(); sonar(); setAvisos(true); })}>
          {avisos ? 'Avisos activados' : 'Activar avisos con sonido'}
        </button>
        <a className="btn btn--sm" href="/api/admin/solicitudes.csv">Exportar</a>
        <button className="btn btn--sm" onClick={() => intentar(async () => { await api('logout', { method: 'POST' }); setDentro(false); })}>Salir</button>
      </div>
      <nav className="secciones">
        {[['cotizaciones', 'Cotizaciones'], ['web', 'Página web']].map(([id, n]) => (
          <button key={id} aria-pressed={seccion === id} onClick={() => setSeccion(id)}>{n}</button>
        ))}
      </nav>
      {seccion === 'web' ? <PaginaWeb /> : (<>
      <nav className="fila">
        {VISTAS.map((v) => (
          <button key={v.id} className={`btn btn--sm${v.id === vista ? ' btn--primary' : ''}`} aria-pressed={v.id === vista} onClick={() => setVista(v.id)}>
            {v.nombre} ({de(v).length})
          </button>
        ))}
      </nav>
      {error && <p role="alert">{error}</p>}
      {vista !== 'solicitudes' && <p>Total: <strong>{soles(de(actual).reduce((t, s) => t + (s.monto || 0), 0))}</strong></p>}
      {porBorrar && (
        <div className="fila" role="alertdialog">
          <span>¿Eliminar {porBorrar} definitivamente?</span>
          <button className="btn btn--sm" onClick={() => intentar(async () => { await api(`solicitudes/${porBorrar}`, { method: 'DELETE' }); setPorBorrar(null); await cargar(); })}>Sí, eliminar</button>
          <button className="btn btn--sm" onClick={() => setPorBorrar(null)}>Cancelar</button>
        </div>
      )}
      {de(actual).length === 0 && <p>No hay registros en esta sección.</p>}
      {de(actual).map((s) => <Tarjeta key={s.folio} s={s} estados={estados} guardar={guardar} borrar={setPorBorrar} />)}
      </>)}
    </main>
  );
}
