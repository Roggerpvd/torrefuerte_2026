import "server-only";

// Límite simple en memoria (suficiente para un solo servidor). En producción serverless,
// reemplazar por un almacén compartido (p. ej. Upstash/Vercel KV).
const registro = new Map<string, number[]>();

export function limitar(clave: string, max: number, ventanaMs: number): boolean {
  const ahora = Date.now();
  const recientes = (registro.get(clave) ?? []).filter((t) => ahora - t < ventanaMs);
  if (recientes.length >= max) {
    registro.set(clave, recientes);
    return false;
  }
  recientes.push(ahora);
  registro.set(clave, recientes);
  if (registro.size > 5000) {
    for (const [k, v] of registro) if (v.every((t) => ahora - t >= ventanaMs)) registro.delete(k);
  }
  return true;
}

export function ipDe(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}
