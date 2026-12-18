import { z } from "zod";
import {
  CANALES,
  DOCUMENTACION,
  HORARIOS,
  PLAZOS,
  PRESUPUESTOS,
  SITUACION_TERRENO,
  TIPOS_CLIENTE,
  TIPOS_PROYECTO,
  ids,
} from "@/data/options";
import { TODOS_SERVICIOS } from "@/data/services";

const servicioIds = new Set(TODOS_SERVICIOS.map((s) => s.id));

// Esquema único: se usa en el formulario (validación por pasos) y en la API (validación final).
const baseSchema = z.object({
    // Paso 1 · Datos de contacto
    nombre: z.string().trim().min(3, "Escribe tu nombre completo").max(120, "Máximo 120 caracteres"),
    telefono: z
      .string()
      .trim()
      .regex(/^\+?[\d\s-]{7,18}$/, "Ingresa un teléfono válido (solo números)"),
    email: z.string().trim().max(160).pipe(z.email("Ingresa un correo válido")),
    tipoCliente: z.enum(ids(TIPOS_CLIENTE), "Selecciona una opción"),
    empresa: z.string().trim().max(160, "Máximo 160 caracteres").default(""),
    ruc: z
      .string()
      .trim()
      .regex(/^(\d{11})?$/, "El RUC tiene 11 dígitos")
      .default(""),

    // Paso 2 · Proyecto
    servicios: z
      .array(z.string().refine((s) => servicioIds.has(s), "Servicio no válido"))
      .min(1, "Elige al menos un servicio")
      .max(8, "Máximo 8 servicios"),
    tipoProyecto: z.enum(ids(TIPOS_PROYECTO), "Selecciona el tipo de proyecto"),
    ubicacion: z.string().trim().min(3, "Indica ciudad y distrito").max(200, "Máximo 200 caracteres"),
    situacionTerreno: z.enum(ids(SITUACION_TERRENO), "Selecciona una opción"),
    areaM2: z.number("Debe ser un número").positive("Debe ser mayor a 0").max(1_000_000).optional(),
    pisos: z.number("Debe ser un número").int("Debe ser entero").min(1).max(60, "Máximo 60").optional(),

    // Paso 3 · Detalles
    documentacion: z.array(z.enum(ids(DOCUMENTACION))).max(6).default([]),
    presupuesto: z.enum(ids(PRESUPUESTOS), "Selecciona un rango"),
    plazo: z.enum(ids(PLAZOS), "Selecciona un plazo"),
    descripcion: z
      .string()
      .trim()
      .min(10, "Cuéntanos un poco más (mínimo 10 caracteres)")
      .max(2000, "Máximo 2000 caracteres"),
    enlace: z
      .string()
      .trim()
      .max(300)
      .refine((v) => v === "" || /^https?:\/\/\S+\.\S+/.test(v), "Ingresa un enlace válido (https://...)")
      .default(""),
    canal: z.enum(ids(CANALES), "Selecciona un canal"),
    horario: z.enum(ids(HORARIOS), "Selecciona un horario"),
    acepta: z.literal(true, "Debes aceptar el tratamiento de datos para continuar"),

    // Campo trampa anti-bots: debe llegar vacío
    web: z.string().max(0).optional(),
});

export type SolicitudInput = z.infer<typeof baseSchema>;

export type ResultadoValidacion = { ok: true; data: SolicitudInput } | { ok: false; campos: Record<string, string> };

/** Reglas que dependen de varios campos (se evalúan aparte para que funcionen aunque otros campos estén incompletos). */
function reglasCruzadas(d: Record<string, unknown>): Record<string, string> {
  const t = d.tipoCliente;
  if (typeof t === "string" && t !== "" && t !== "persona" && String(d.empresa ?? "").trim().length < 2) {
    return { empresa: "Indica el nombre de la empresa o entidad" };
  }
  return {};
}

/** Validación completa (la usa la API). Devuelve el primer mensaje de cada campo con error. */
export function validarSolicitud(datos: unknown): ResultadoValidacion {
  const r = baseSchema.safeParse(datos);
  const campos: Record<string, string> = {};
  if (!r.success) for (const i of r.error.issues) campos[String(i.path[0] ?? "_")] ??= i.message;
  if (typeof datos === "object" && datos !== null) {
    for (const [k, v] of Object.entries(reglasCruzadas(datos as Record<string, unknown>))) campos[k] ??= v;
  }
  return r.success && Object.keys(campos).length === 0 ? { ok: true, data: r.data } : { ok: false, campos };
}

export const PASOS_CAMPOS: string[][] = [
  ["nombre", "telefono", "email", "tipoCliente", "empresa", "ruc"],
  ["servicios", "tipoProyecto", "ubicacion", "situacionTerreno", "areaM2", "pisos"],
  ["documentacion", "presupuesto", "plazo", "descripcion", "enlace", "canal", "horario", "acepta"],
];

/** Devuelve { campo: mensaje } solo para los campos pedidos (validación por pasos del formulario). */
export function erroresDeCampos(datos: unknown, campos: string[]): Record<string, string> {
  const v = validarSolicitud(datos);
  if (v.ok) return {};
  return Object.fromEntries(Object.entries(v.campos).filter(([k]) => campos.includes(k)));
}

// ── Actualización desde el panel admin ──
export const actualizacionSchema = z.object({
  estado: z.enum(["nueva", "en_revision", "cotizada", "aprobada", "cerrada"]).optional(),
  mensajePublico: z.string().trim().max(500).optional(),
  nota: z.string().trim().min(1).max(1000).optional(),
  cotizacion: z
    .object({
      monto: z.number().min(0).max(1_000_000_000).nullable().optional(),
      plazoDias: z.number().int().min(0).max(5000).nullable().optional(),
      detalle: z.string().trim().max(1000).optional(),
      visible: z.boolean().optional(),
    })
    .optional(),
});
export type ActualizacionInput = z.infer<typeof actualizacionSchema>;
