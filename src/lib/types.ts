import type { EstadoId } from "@/data/options";
import type { SolicitudInput } from "./validation";

export type Cotizacion = {
  monto: number | null;
  moneda: "PEN";
  plazoDias: number | null;
  detalle: string;
  /** Si es true, el cliente ve monto y plazo en /seguimiento */
  visible: boolean;
  actualizadaEn: string;
};

export type Nota = { id: string; texto: string; fecha: string };

export type Evento = { estado: EstadoId; fecha: string };

export type Solicitud = {
  id: string;
  codigo: string; // código de seguimiento para el cliente (ej. TF-7K3Q9X)
  creadaEn: string;
  actualizadaEn: string;
  estado: EstadoId;
  historial: Evento[];
  datos: Omit<SolicitudInput, "acepta" | "web"> & { aceptaDatosEn: string };
  cotizacion: Cotizacion | null;
  mensajePublico: string;
  notas: Nota[];
};
