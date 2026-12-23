import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DIR } from './config.js';

/** Almacenamiento en un archivo JSON (data/solicitudes.json): desarrollo y servidores con disco. */
export function crearBackendArchivo(dir = DIR) {
  const archivo = path.join(dir, 'solicitudes.json');
  let cola = Promise.resolve();
  const enCola = (fn) => {
    const corrida = cola.then(fn, fn);
    cola = corrida.catch(() => undefined);
    return corrida;
  };

  async function leer() {
    try {
      return JSON.parse(await fs.readFile(archivo, 'utf8'));
    } catch (e) {
      if (e.code === 'ENOENT') return [];
      throw e; // un archivo dañado no se sobrescribe: se avisa
    }
  }
  async function escribir(lista) {
    await fs.mkdir(dir, { recursive: true });
    const tmp = `${archivo}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(lista, null, 2), 'utf8');
    await fs.rename(tmp, archivo);
  }

  const push = path.join(dir, 'push.json');
  const leerPush = async () => {
    try {
      return JSON.parse(await fs.readFile(push, 'utf8'));
    } catch (e) {
      if (e.code === 'ENOENT') return {};
      throw e;
    }
  };
  const cambiarPush = (endpoint, s) =>
    enCola(async () => {
      const m = await leerPush();
      if (s) m[endpoint] = s;
      else delete m[endpoint];
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(push, JSON.stringify(m), 'utf8');
    });

  const leerMapa = async (nombre) => {
    try {
      return JSON.parse(await fs.readFile(path.join(dir, `${nombre}.json`), 'utf8'));
    } catch (e) {
      if (e.code === 'ENOENT') return {};
      throw e;
    }
  };
  const cambiarMapa = (nombre, fn) =>
    enCola(async () => {
      const m = await leerMapa(nombre);
      fn(m);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, `${nombre}.json`), JSON.stringify(m), 'utf8');
    });

  const golpes = new Map();
  setInterval(() => {
    const ahora = Date.now();
    for (const [k, g] of golpes) if (g.hasta < ahora) golpes.delete(k);
  }, 60_000).unref();

  return {
    todas: () => leer(),
    insertar: (s) =>
      enCola(async () => {
        const lista = await leer();
        if (lista.some((x) => x.folio === s.folio)) return false;
        await escribir([s, ...lista]);
        return true;
      }),
    modificar: (folio, fn) =>
      enCola(async () => {
        const lista = await leer();
        const s = lista.find((x) => x.folio === folio);
        if (!s) return null;
        fn(s);
        await escribir(lista);
        return s;
      }),
    borrar: (folio) =>
      enCola(async () => {
        const lista = await leer();
        const resto = lista.filter((x) => x.folio !== folio);
        if (resto.length === lista.length) return false;
        await escribir(resto);
        return true;
      }),
    suscripciones: async () => Object.values(await leerPush()),
    suscribir: (s) => cambiarPush(s.endpoint, s),
    desuscribir: (endpoint) => cambiarPush(endpoint, null),
    todos: async (nombre) => Object.values(await leerMapa(nombre)),
    poner: (nombre, id, v) => cambiarMapa(nombre, (m) => (m[id] = v)),
    quitar: (nombre, id) => cambiarMapa(nombre, (m) => delete m[id]),
    // Contador de intentos por ventana de tiempo (en memoria)
    async contar(clave, ventanaMs) {
      const ahora = Date.now();
      const g = golpes.get(clave);
      if (!g || g.hasta < ahora) {
        golpes.set(clave, { n: 1, hasta: ahora + ventanaMs });
        return 1;
      }
      return ++g.n;
    },
  };
}
