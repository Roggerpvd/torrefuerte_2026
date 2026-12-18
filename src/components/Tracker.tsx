"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Search } from "lucide-react";

type Resp = {
  codigo: string;
  estado: string;
  estadoLabel: string;
  creadaEn: string;
  actualizadaEn: string;
  mensaje: string;
  historial: { estado: string; label: string; fecha: string }[];
  cotizacion: { monto: number | null; moneda: string; plazoDias: number | null; detalle: string } | null;
};

const fecha = (iso: string) =>
  new Date(iso).toLocaleString("es-PE", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function Tracker() {
  const uid = useId();
  const params = useSearchParams();
  const [codigo, setCodigo] = useState(params.get("codigo") ?? "");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [r, setR] = useState<Resp | null>(null);

  const consultar = useCallback(async (c: string) => {
    setError("");
    setR(null);
    const limpio = c.trim().toUpperCase();
    if (!/^TF-[A-Z0-9]{6}$/.test(limpio)) {
      setError("El código debe tener el formato TF-XXXXXX (por ejemplo TF-7K3Q9X).");
      return;
    }
    setCargando(true);
    try {
      const res = await fetch(`/api/seguimiento?codigo=${encodeURIComponent(limpio)}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok) setR(json);
      else setError(json.error ?? "No pudimos consultar tu solicitud.");
    } catch {
      setError("No hay conexión con el servidor. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const inicial = params.get("codigo");
    if (inicial) void consultar(inicial);
  }, [params, consultar]);

  return (
    <div className="glass track">
      <form
        className="track-form"
        onSubmit={(e) => {
          e.preventDefault();
          void consultar(codigo);
        }}
      >
        <label htmlFor={`${uid}-c`} className="sr-only">
          Código de seguimiento
        </label>
        <input
          id={`${uid}-c`}
          className="field-input"
          placeholder="TF-XXXXXX"
          value={codigo}
          maxLength={9}
          autoComplete="off"
          onChange={(e) => setCodigo(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${uid}-e` : undefined}
        />
        <button className="btn btn-primary" type="submit" disabled={cargando}>
          <Search aria-hidden="true" /> {cargando ? "Consultando…" : "Consultar"}
        </button>
      </form>

      {error && (
        <p className="alert" role="alert" id={`${uid}-e`} style={{ marginTop: 18 }}>
          {error}
        </p>
      )}

      {r && (
        <div aria-live="polite" style={{ marginTop: 28 }}>
          <p>
            Solicitud <b>{r.codigo}</b>
          </p>
          <p style={{ marginTop: 10 }}>
            <span className="status-pill">{r.estadoLabel}</span>
          </p>
          <p className="hint" style={{ marginTop: 8 }}>
            Última actualización: {fecha(r.actualizadaEn)}
          </p>

          {r.mensaje && (
            <p className="alert" role="status" style={{ marginTop: 18 }}>
              {r.mensaje}
            </p>
          )}

          {r.cotizacion && (
            <div className="quote-box">
              <small className="hint">Cotización</small>
              <div>
                {r.cotizacion.monto != null && (
                  <b>
                    S/ {r.cotizacion.monto.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </b>
                )}
              </div>
              {r.cotizacion.plazoDias != null && <p>Plazo estimado: {r.cotizacion.plazoDias} días</p>}
              {r.cotizacion.detalle && <p style={{ marginTop: 8, color: "var(--muted)" }}>{r.cotizacion.detalle}</p>}
            </div>
          )}

          <ol className="timeline" aria-label="Historial de la solicitud">
            {r.historial.map((h, i) => (
              <li className="tl-item" key={`${h.estado}-${i}`}>
                <span className="tl-dot">
                  <Check aria-hidden="true" />
                </span>
                <div>
                  <b>{h.label}</b>
                  <small>{fecha(h.fecha)}</small>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
