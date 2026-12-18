// Permite que cualquier botón (servicios, proyectos) precargue el formulario de cotización.
export type PedidoCotizacion = { servicio?: string; tipoProyecto?: string; descripcion?: string };

export function pedirCotizacion(detalle: PedidoCotizacion) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<PedidoCotizacion>("tf:cotizar", { detail: detalle }));
  document.getElementById("cotizar")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
