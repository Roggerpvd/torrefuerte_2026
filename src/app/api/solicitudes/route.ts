import { NextResponse } from "next/server";
import { esAdmin, mismoOrigen } from "@/lib/auth";
import { ipDe, limitar } from "@/lib/rateLimit";
import { crearSolicitud, listarSolicitudes } from "@/lib/store";
import { validarSolicitud } from "@/lib/validation";

export const dynamic = "force-dynamic";

// POST público: el cliente envía su solicitud de cotización
export async function POST(req: Request) {
  if (!mismoOrigen(req)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  if (!limitar(`sol:${ipDe(req)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Has enviado varias solicitudes seguidas. Intenta de nuevo en unos minutos o escríbenos por WhatsApp." },
      { status: 429 },
    );
  }

  let cuerpo: unknown;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud mal formada" }, { status: 400 });
  }

  // Honeypot: si el campo oculto viene lleno, fingimos éxito sin guardar nada
  if (typeof cuerpo === "object" && cuerpo && "web" in cuerpo && (cuerpo as { web?: string }).web) {
    return NextResponse.json({ ok: true, codigo: "TF-XXXXXX" }, { status: 201 });
  }

  const r = validarSolicitud(cuerpo);
  if (!r.ok) {
    return NextResponse.json({ error: "Revisa los campos marcados", campos: r.campos }, { status: 422 });
  }

  const s = await crearSolicitud(r.data);
  return NextResponse.json({ ok: true, codigo: s.codigo }, { status: 201 });
}

// GET solo administrador: listado completo
export async function GET() {
  if (!(await esAdmin())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  return NextResponse.json({ solicitudes: await listarSolicitudes() });
}
