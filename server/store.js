import { randomBytes, randomInt } from 'node:crypto';
import { REDIS_TCP, REDIS_TOKEN, REDIS_URL, usaRedis } from './config.js';
import { crearBackendArchivo } from './store.file.js';
import { crearBackendRedis } from './store.redis.js';

/**
 * Capa de datos. Con las variables de Upstash Redis (Vercel) guarda en Redis; si no, en
 * data/solicitudes.json. Para otra base de datos basta con crear un backend con la misma forma.
 */
export const ESTADOS = {
  nueva: 'Nueva',
  contactada: 'Contactada',
  cotizada: 'Cotizada',
  concretada: 'Concretada',
  finalizada: 'Finalizada',
  descartada: 'Descartada',
};
// Estados de la versión anterior
const ANTERIORES = { revision: 'contactada', cerrada: 'finalizada' };

let backend;
export async function iniciarAlmacen(forzado) {
  if (forzado) return (backend = forzado);
  if (REDIS_TCP && !(REDIS_URL && REDIS_TOKEN)) {
    const { default: Redis } = await import('ioredis');
    backend = crearBackendRedis(new Redis(REDIS_TCP, { maxRetriesPerRequest: 2 }));
  } else if (usaRedis) {
    const { Redis } = await import('@upstash/redis');
    backend = crearBackendRedis(new Redis({ url: REDIS_URL, token: REDIS_TOKEN }));
  } else {
    backend = crearBackendArchivo();
  }
  return backend;
}
export const almacenamiento = () => (usaRedis ? 'redis' : 'archivo');

const ALFABETO = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function nuevoFolio(fecha = new Date()) {
  const yy = String(fecha.getFullYear()).slice(2);
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  let azar = '';
  for (let i = 0; i < 4; i++) azar += ALFABETO[randomInt(ALFABETO.length)];
  return `TF-${yy}${mm}${dd}-${azar}`;
}

export async function listar() {
  return (await backend.todas())
    .map((s) => ({ ...s, estado: ANTERIORES[s.estado] ?? s.estado }))
    .sort((a, b) => b.creada.localeCompare(a.creada));
}

export async function crear(datos, folioSugerido) {
  const ahora = new Date().toISOString();
  const base = {
    ...datos,
    creada: ahora,
    actualizada: ahora,
    estado: 'nueva',
    envio: 'servidor',
    historial: [{ estado: 'nueva', fecha: ahora }],
    notas: [],
  };
  let folio = /^TF-\d{6}-[A-Z0-9]{4}$/.test(folioSugerido ?? '') ? folioSugerido : nuevoFolio();
  for (let intento = 0; intento < 8; intento++) {
    const s = { ...base, folio };
    if (await backend.insertar(s)) return s;
    folio = nuevoFolio(); // el folio ya existía
  }
  throw new Error('No se pudo asignar un folio.');
}

export function actualizar(folio, { estado, nota, monto }) {
  return backend.modificar(folio, (s) => {
    const ahora = new Date().toISOString();
    if (estado && estado !== s.estado) {
      s.estado = estado;
      s.historial.push({ estado, fecha: ahora });
    }
    if (monto !== undefined) s.monto = monto;
    if (nota) s.notas.push({ id: randomBytes(5).toString('hex'), texto: nota, fecha: ahora });
    s.actualizada = ahora;
  });
}

export const eliminar = (folio) => backend.borrar(folio);
export const contar = (clave, ventanaMs) => backend.contar(clave, ventanaMs);
export const suscripciones = () => backend.suscripciones();
export const guardarSuscripcion = (s) => backend.suscribir(s);
export const quitarSuscripcion = (endpoint) => backend.desuscribir(endpoint);
export const todos = (nombre) => backend.todos(nombre);
export const poner = (nombre, id, valor) => backend.poner(nombre, id, valor);
export const quitar = (nombre, id) => backend.quitar(nombre, id);
