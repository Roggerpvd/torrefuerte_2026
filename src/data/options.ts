// Opciones del formulario de cotización. Compartidas por cliente (formulario) y servidor (validación).

export const TIPOS_CLIENTE = [
  { id: "persona", label: "Persona natural" },
  { id: "empresa", label: "Empresa" },
  { id: "entidad", label: "Entidad pública" },
] as const;

export const TIPOS_PROYECTO = [
  { id: "residencial", label: "Residencial (vivienda)" },
  { id: "comercial", label: "Comercial" },
  { id: "educativo", label: "Educativo" },
  { id: "industrial", label: "Industrial / agroindustrial" },
  { id: "publico", label: "Obra pública / saneamiento" },
  { id: "otro", label: "Otro" },
] as const;

export const SITUACION_TERRENO = [
  { id: "propio", label: "Tengo el terreno / inmueble" },
  { id: "buscando", label: "Aún estoy buscando terreno" },
  { id: "existente", label: "Es una edificación existente" },
] as const;

export const DOCUMENTACION = [
  { id: "planos", label: "Planos" },
  { id: "memoria", label: "Memoria / especificaciones" },
  { id: "licencia", label: "Licencia de obra" },
  { id: "suelos", label: "Estudio de suelos" },
  { id: "expediente", label: "Expediente técnico" },
  { id: "ninguna", label: "Aún no tengo documentos" },
] as const;

export const PRESUPUESTOS = [
  { id: "menos-20k", label: "Hasta S/ 20,000" },
  { id: "20k-50k", label: "S/ 20,000 – 50,000" },
  { id: "50k-150k", label: "S/ 50,000 – 150,000" },
  { id: "150k-500k", label: "S/ 150,000 – 500,000" },
  { id: "mas-500k", label: "Más de S/ 500,000" },
  { id: "sin-definir", label: "Aún no lo defino" },
] as const;

export const PLAZOS = [
  { id: "urgente", label: "Urgente (menos de 1 mes)" },
  { id: "1-3m", label: "1 a 3 meses" },
  { id: "3-6m", label: "3 a 6 meses" },
  { id: "6m+", label: "Más de 6 meses" },
  { id: "flexible", label: "Flexible / por definir" },
] as const;

export const CANALES = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "llamada", label: "Llamada" },
  { id: "correo", label: "Correo" },
] as const;

export const HORARIOS = [
  { id: "manana", label: "Mañana" },
  { id: "tarde", label: "Tarde" },
  { id: "noche", label: "Noche" },
  { id: "cualquiera", label: "Cualquier horario" },
] as const;

export const ESTADOS = [
  { id: "nueva", label: "Nueva", publico: "Recibida" },
  { id: "en_revision", label: "En revisión", publico: "En revisión técnica" },
  { id: "cotizada", label: "Cotizada", publico: "Cotización enviada" },
  { id: "aprobada", label: "Aprobada", publico: "Aprobada" },
  { id: "cerrada", label: "Cerrada", publico: "Cerrada" },
] as const;

export type EstadoId = (typeof ESTADOS)[number]["id"];

export const label = (lista: readonly { id: string; label: string }[], id?: string) =>
  lista.find((x) => x.id === id)?.label ?? id ?? "—";

export const ids = <T extends readonly { id: string }[]>(l: T) => l.map((x) => x.id) as unknown as [T[number]["id"], ...T[number]["id"][]];
