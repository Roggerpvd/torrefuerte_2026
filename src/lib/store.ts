import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { ActualizacionInput, SolicitudInput } from "./validation";
import type { Solicitud } from "./types";

/**
 * Almacenamiento en archivo JSON (data/solicitudes.json). Ideal para desarrollo local y demos.
 * Todo el acceso pasa por esta capa: para producción (p. ej. Vercel + Neon/Postgres) basta
 * con reimplementar estas funciones con la misma firma. Ver README.
 */
const DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
const FILE = path.join(DIR, "solicitudes.json");

let cola: Promise<unknown> = Promise.resolve();
function enCola<T>(fn: () => Promise<T>): Promise<T> {
  const run = cola.then(fn, fn);
  cola = run.catch(() => undefined);
  return run;
}

async function leer(): Promise<Solicitud[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Solicitud[];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

async function escribir(lista: Solicitud[]) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(lista, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

const ALFABETO = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // sin 0/O/1/I para evitar confusiones
function generarCodigo(existentes: Set<string>) {
  for (;;) {
    let c = "TF-";
    for (let i = 0; i < 6; i++) c += ALFABETO[randomInt(ALFABETO.length)];
    if (!existentes.has(c)) return c;
  }
}

export async function listarSolicitudes(): Promise<Solicitud[]> {
  const l = await leer();
  return l.sort((a, b) => b.creadaEn.localeCompare(a.creadaEn));
}

export async function obtenerPorCodigo(codigo: string): Promise<Solicitud | null> {
  const c = codigo.trim().toUpperCase();
  return (await leer()).find((s) => s.codigo === c) ?? null;
}

export function crearSolicitud(input: SolicitudInput): Promise<Solicitud> {
  return enCola(async () => {
    const lista = await leer();
    const ahora = new Date().toISOString();
    // `acepta` y `web` no se guardan tal cual: dejamos constancia de cuándo se aceptó el tratamiento de datos
    const { acepta: _acepta, web: _web, ...resto } = input;
    void _acepta;
    void _web;
    const s: Solicitud = {
      id: randomUUID(),
      codigo: generarCodigo(new Set(lista.map((x) => x.codigo))),
      creadaEn: ahora,
      actualizadaEn: ahora,
      estado: "nueva",
      historial: [{ estado: "nueva", fecha: ahora }],
      datos: { ...resto, aceptaDatosEn: ahora },
      cotizacion: null,
      mensajePublico: "",
      notas: [],
    };
    lista.push(s);
    await escribir(lista);
    return s;
  });
}

export function actualizarSolicitud(id: string, cambios: ActualizacionInput): Promise<Solicitud | null> {
  return enCola(async () => {
    const lista = await leer();
    const s = lista.find((x) => x.id === id);
    if (!s) return null;
    const ahora = new Date().toISOString();

    if (cambios.estado && cambios.estado !== s.estado) {
      s.estado = cambios.estado;
      s.historial.push({ estado: cambios.estado, fecha: ahora });
    }
    if (cambios.mensajePublico !== undefined) s.mensajePublico = cambios.mensajePublico;
    if (cambios.nota) s.notas.unshift({ id: randomUUID(), texto: cambios.nota, fecha: ahora });
    if (cambios.cotizacion) {
      const prev = s.cotizacion ?? { monto: null, moneda: "PEN" as const, plazoDias: null, detalle: "", visible: false, actualizadaEn: ahora };
      s.cotizacion = {
        ...prev,
        ...(cambios.cotizacion.monto !== undefined && { monto: cambios.cotizacion.monto }),
        ...(cambios.cotizacion.plazoDias !== undefined && { plazoDias: cambios.cotizacion.plazoDias }),
        ...(cambios.cotizacion.detalle !== undefined && { detalle: cambios.cotizacion.detalle }),
        ...(cambios.cotizacion.visible !== undefined && { visible: cambios.cotizacion.visible }),
        actualizadaEn: ahora,
      };
    }
    s.actualizadaEn = ahora;
    await escribir(lista);
    return s;
  });
}

export function eliminarSolicitud(id: string): Promise<boolean> {
  return enCola(async () => {
    const lista = await leer();
    const nueva = lista.filter((x) => x.id !== id);
    if (nueva.length === lista.length) return false;
    await escribir(nueva);
    return true;
  });
}
