"use client";

import { pedirCotizacion } from "@/lib/cotizar";

export function ServiceChip({ id, label }: { id: string; label: string }) {
  return (
    <button type="button" className="chip chip-sm" onClick={() => pedirCotizacion({ servicio: id })} title="Cotizar este servicio">
      {label}
    </button>
  );
}
