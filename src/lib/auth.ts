import "server-only";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE_ADMIN = "tf_admin";
const DURACION_MS = 8 * 60 * 60 * 1000; // 8 horas
const esProd = process.env.NODE_ENV === "production";

function secreto(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (!esProd) return "solo-desarrollo-torre-fuerte-cambia-esto-en-produccion";
  throw new Error("Falta SESSION_SECRET (mínimo 32 caracteres) en las variables de entorno.");
}

function claveAdmin(): string {
  const p = process.env.ADMIN_PASSWORD;
  if (p) return p;
  if (!esProd) return "admin123";
  throw new Error("Falta ADMIN_PASSWORD en las variables de entorno.");
}

/** true si se está usando la clave de prueba de desarrollo */
export const usaClaveDePrueba = () => !esProd && !process.env.ADMIN_PASSWORD;

const sha = (v: string) => createHash("sha256").update(v).digest();

export function claveCorrecta(intento: string): boolean {
  return timingSafeEqual(sha(intento), sha(claveAdmin()));
}

function firmar(payload: string) {
  return createHmac("sha256", secreto()).update(payload).digest("hex");
}

export function crearToken(): string {
  const exp = String(Date.now() + DURACION_MS);
  return `${exp}.${firmar(exp)}`;
}

export function tokenValido(token?: string): boolean {
  if (!token) return false;
  const [exp, firma] = token.split(".");
  if (!exp || !firma) return false;
  const esperado = firmar(exp);
  if (firma.length !== esperado.length) return false;
  if (!timingSafeEqual(Buffer.from(firma), Buffer.from(esperado))) return false;
  return Number(exp) > Date.now();
}

export async function esAdmin(): Promise<boolean> {
  const jar = await cookies();
  return tokenValido(jar.get(COOKIE_ADMIN)?.value);
}

export const opcionesCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: esProd,
  path: "/",
  maxAge: DURACION_MS / 1000,
};

/** Protección extra contra CSRF en peticiones que modifican datos: el Origin debe coincidir con el Host. */
export function mismoOrigen(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // peticiones del mismo sitio sin cabecera Origin (p. ej. curl)
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}
