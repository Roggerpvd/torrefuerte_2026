/**
 * Almacenamiento en Upstash Redis (se conecta desde Vercel → Storage → Marketplace).
 * Cada solicitud es un campo de un hash; el cliente se inyecta para poder probarlo.
 */
const CLAVE = 'tf:solicitudes';

const leerValor = (v) => {
  if (typeof v === 'string') {
    try {
      return JSON.parse(v);
    } catch {
      return null;
    }
  }
  return v ?? null; // el cliente de Upstash ya devuelve objetos
};

export function crearBackendRedis(r) {
  return {
    async todas() {
      const todo = (await r.hgetall(CLAVE)) ?? {};
      return Object.values(todo).map(leerValor).filter(Boolean);
    },
    async insertar(s) {
      return (await r.hsetnx(CLAVE, s.folio, JSON.stringify(s))) === 1;
    },
    async modificar(folio, fn) {
      const s = leerValor(await r.hget(CLAVE, folio));
      if (!s) return null;
      fn(s);
      await r.hset(CLAVE, { [folio]: JSON.stringify(s) });
      return s;
    },
    async borrar(folio) {
      return (await r.hdel(CLAVE, folio)) > 0;
    },
    async suscripciones() {
      return Object.values((await r.hgetall('tf:push')) ?? {}).map(leerValor).filter(Boolean);
    },
    async suscribir(s) {
      await r.hset('tf:push', { [s.endpoint]: JSON.stringify(s) });
    },
    async desuscribir(endpoint) {
      await r.hdel('tf:push', endpoint);
    },
    async todos(nombre) {
      return Object.values((await r.hgetall(`tf:${nombre}`)) ?? {}).map(leerValor).filter(Boolean);
    },
    async poner(nombre, id, valor) {
      await r.hset(`tf:${nombre}`, { [id]: JSON.stringify(valor) });
    },
    async quitar(nombre, id) {
      await r.hdel(`tf:${nombre}`, id);
    },
    async contar(clave, ventanaMs) {
      const k = `tf:limite:${clave}`;
      const n = await r.incr(k);
      if (n === 1) await r.pexpire(k, ventanaMs);
      return n;
    },
  };
}
