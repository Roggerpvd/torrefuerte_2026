import { NextResponse } from "next/server";
import { esAdmin, mismoOrigen } from "@/lib/auth";
import { actualizarSolicitud, eliminarSolicitud } from "@/lib/store";
import { actualizacionSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await esAdmin())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (!mismoOrigen(req)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  const { id } = await params;

  let cuerpo: unknown;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud mal formada" }, { status: 400 });
  }
  const r = actualizacionSchema.safeParse(cuerpo);
  if (!r.success) return NextResponse.json({ error: "Datos no válidos", detalle: r.error.issues }, { status: 422 });

  const s = await actualizarSolicitud(id, r.data);
  if (!s) return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  return NextResponse.json({ solicitud: s });
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await esAdmin())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (!mismoOrigen(req)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  const { id } = await params;
  const ok = await eliminarSolicitud(id);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "No encontrada" }, { status: 404 });
}
