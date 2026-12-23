import { NextResponse } from "next/server";
import { claveCorrecta, COOKIE_ADMIN, crearToken, mismoOrigen, opcionesCookie } from "@/lib/auth";
import { ipDe, limitar } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!mismoOrigen(req)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  if (!limitar(`login:${ipDe(req)}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Demasiados intentos. Espera unos minutos." }, { status: 429 });
  }
  let clave = "";
  try {
    clave = String((await req.json())?.clave ?? "");
  } catch {
    /* cuerpo vacío */
  }
  if (!clave || !claveCorrecta(clave)) {
    return NextResponse.json({ error: "Clave incorrecta" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_ADMIN, crearToken(), opcionesCookie);
  return res;
}
