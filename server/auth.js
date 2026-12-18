import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DIR, usaRedis } from './config.js';

export const COOKIE = 'tf_admin';
const DURACION = 1000 * 60 * 60 * 12; // la sesión dura 12 horas

const sha = (s) => createHmac('sha256', 'tf-cmp').update(String(s)).digest();
const iguales = (a, b) => timingSafeEqual(sha(a), sha(b));

/** Clave del administrador: variable ADMIN_PASSWORD. Sin ella, en desarrollo se genera una al azar. */
export function resolverClave() {
  const clave = process.env.ADMIN_PASSWORD;
  if (clave) {
    if (clave.length < 8) throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres.');
    return { clave, generada: false };
  }
  if (process.env.NODE_ENV === 'production' || process.argv.includes('--produccion')) {
    throw new Error('Falta ADMIN_PASSWORD (obligatoria en producción).');
  }
  return { clave: randomBytes(6).toString('hex'), generada: true };
}

/** Secreto para firmar la sesión: SESSION_SECRET o, en local, uno guardado en data/.secret */
export async function resolverSecreto() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (usaRedis) throw new Error('Falta SESSION_SECRET (texto largo al azar, mínimo 32 caracteres).');
  const archivo = path.join(DIR, '.secret');
  try {
    return (await fs.readFile(archivo, 'utf8')).trim();
  } catch {
    const nuevo = randomBytes(32).toString('hex');
    await fs.mkdir(DIR, { recursive: true });
    await fs.writeFile(archivo, nuevo, { mode: 0o600 });
    return nuevo;
  }
}

export function crearAuth({ clave, secreto }) {
  const firmar = (exp) => createHmac('sha256', secreto).update(String(exp)).digest('hex');
  return {
    claveCorrecta: (intento) => typeof intento === 'string' && iguales(intento, clave),
    crearToken() {
      const exp = Date.now() + DURACION;
      return `${exp}.${firmar(exp)}`;
    },
    tokenValido(token) {
      if (typeof token !== 'string') return false;
      const [exp, firma] = token.split('.');
      if (!exp || !firma || Number(exp) < Date.now()) return false;
      const esperada = firmar(exp);
      return firma.length === esperada.length && timingSafeEqual(Buffer.from(firma), Buffer.from(esperada));
    },
    duracion: DURACION,
  };
}

export function leerCookie(req, nombre) {
  const raw = req.headers.cookie;
  if (!raw) return undefined;
  for (const par of raw.split(';')) {
    const i = par.indexOf('=');
    if (i > 0 && par.slice(0, i).trim() === nombre) return decodeURIComponent(par.slice(i + 1).trim());
  }
  return undefined;
}
