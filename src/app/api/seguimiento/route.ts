import { NextResponse } from "next/server";
import { ESTADOS } from "@/data/options";
import { ipDe, limitar } from "@/lib/rateLimit";
import { obtenerPorCodigo } from "@/lib/store";

export const dynamic = "force-dynamic";

// Consulta pública por código: devuelve solo lo que el cliente puede ver (sin datos personales ni notas internas)
export async function GET(req: Request) {
  if (!limitar(`seg:${ipDe(req)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Demasiadas consultas. Intenta en unos minutos." }, { status: 429 });
  }
  const codigo = new URL(req.url).searchParams.get("codigo") ?? "";
  if (!/^TF-[A-Z0-9]{6}$/i.test(codigo.trim())) {
    return NextResponse.json({ error: "El código tiene el formato TF-XXXXXX" }, { status: 400 });
  }
  const s = await obtenerPorCodigo(codigo);
  if (!s) return NextResponse.json({ error: "No encontramos una solicitud con ese código" }, { status: 404 });

  return NextResponse.json({
    codigo: s.codigo,
    estado: s.estado,
    estadoLabel: ESTADOS.find((e) => e.id === s.estado)?.publico ?? s.estado,
    creadaEn: s.creadaEn,
    actualizadaEn: s.actualizadaEn,
    mensaje: s.mensajePublico,
    historial: s.historial.map((h) => ({
      estado: h.estado,
      label: ESTADOS.find((e) => e.id === h.estado)?.publico ?? h.estado,
      fecha: h.fecha,
    })),
    cotizacion:
      s.cotizacion?.visible && (s.estado === "cotizada" || s.estado === "aprobada")
        ? { monto: s.cotizacion.monto, moneda: s.cotizacion.moneda, plazoDias: s.cotizacion.plazoDias, detalle: s.cotizacion.detalle }
        : null,
  });
}
