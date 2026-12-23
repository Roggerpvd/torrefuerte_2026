import { EMPRESA } from '../data/company.js';
import {
  CONTACTO_PREFERIDO,
  DOCUMENTOS,
  ESTADOS_INMUEBLE,
  HORARIOS,
  PLAZOS,
  PRESUPUESTOS,
  TIPOS_PROYECTO,
  nombreDe,
} from '../data/formOptions.js';
import { nombreServicio } from '../data/services.js';

const KEY = 'tf-solicitudes';

/* ───────── Folio ───────── */

export function generarFolio(fecha = new Date()) {
  const yy = String(fecha.getFullYear()).slice(2);
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  const azar = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
  return `TF-${yy}${mm}${dd}-${azar}`;
}

/* ───────── Envío ───────── */

/** Crea la solicitud de forma síncrona, para poder abrir WhatsApp en el mismo clic. */
export const crearSolicitud = (datos) => ({ folio: generarFolio(), ...datos });

/** Copia por correo (o panel). Devuelve true solo si el servidor la confirma. */
export async function enviarAlServidor(solicitud) {
  const propio = import.meta.env.VITE_FORM_ENDPOINT;
  try {
    const res = await fetch(propio || '/api/solicitudes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(solicitud),
      keepalive: true,
      signal: AbortSignal.timeout?.(10000),
    });
    if (!res.ok) return false;
    return propio ? true : typeof (await res.json()).folio === 'string';
  } catch {
    return false;
  }
}

/* ───────── Texto para WhatsApp / correo ───────── */

const dato = (etiqueta, valor) => (valor ? `${etiqueta}: ${valor}` : null);

export function resumenTexto(s) {
  const ubicacion = [s.direccion, s.distrito, s.provincia, s.departamento]
    .filter(Boolean)
    .join(', ');
  const docs = (s.documentos ?? []).map((d) => nombreDe(DOCUMENTOS, d)).join(', ');

  const lineas = [
    `SOLICITUD DE COTIZACIÓN ${s.folio}`,
    '',
    '— CONTACTO —',
    dato('Nombre', s.nombre),
    dato('DNI/RUC', s.documento),
    dato('Empresa', s.empresa),
    dato('Teléfono', s.telefono),
    dato('Correo', s.correo),
    dato(
      'Prefiere',
      `${nombreDe(CONTACTO_PREFERIDO, s.contactoPreferido)} · ${nombreDe(HORARIOS, s.horario)}`,
    ),
    '',
    '— PROYECTO —',
    dato('Servicios', (s.servicios ?? []).map(nombreServicio).join('; ')),
    dato('Tipo de proyecto', nombreDe(TIPOS_PROYECTO, s.tipoProyecto)),
    dato('Estado del inmueble', nombreDe(ESTADOS_INMUEBLE, s.estadoInmueble)),
    dato('Ubicación', ubicacion),
    dato('Área de terreno', s.areaTerreno && `${s.areaTerreno} m²`),
    dato('Área a intervenir/construir', s.areaConstruida && `${s.areaConstruida} m²`),
    dato('N.º de pisos', s.pisos),
    dato('Documentos disponibles', docs),
    '',
    '— ALCANCE Y PLAZOS —',
    dato('Presupuesto referencial', nombreDe(PRESUPUESTOS, s.presupuesto)),
    dato('Plazo deseado', nombreDe(PLAZOS, s.plazo)),
    dato('Inicio deseado', s.inicio),
    dato('Visita técnica', s.visitaTecnica ? 'Sí, la requiero' : 'No por ahora'),
    dato('Enlace a planos/fotos', s.enlace),
    '',
    'Descripción:',
    s.descripcion,
  ];
  return lineas.filter((l) => l !== null).join('\n');
}

export const urlWhatsapp = (s) =>
  `https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent(resumenTexto(s))}`;

export const urlCorreo = (s) =>
  `mailto:${EMPRESA.correo}?subject=${encodeURIComponent(
    `Solicitud de cotización ${s.folio} – ${s.nombre}`,
  )}&body=${encodeURIComponent(resumenTexto(s))}`;

/* ───────── Validación ───────── */

const limpiarTel = (t) => t.replace(/[\s()-]/g, '').replace(/^\+?51/, '');

export function validarPaso(paso, d) {
  const e = {};
  if (paso === 0) {
    if (d.nombre.trim().length < 3) e.nombre = 'Escribe tu nombre completo.';
    if (!/^9\d{8}$/.test(limpiarTel(d.telefono)))
      e.telefono = 'Ingresa un celular de 9 dígitos (ej. 997 443 458).';
    if (d.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.correo.trim()))
      e.correo = 'Ingresa un correo válido.';
    const doc = d.documento.replace(/\s/g, '');
    if (doc && !/^(\d{8}|\d{11})$/.test(doc)) e.documento = 'DNI de 8 dígitos o RUC de 11.';
  }
  if (paso === 1) {
    if (d.servicios.length === 0) e.servicios = 'Elige al menos un servicio.';
    if (!d.tipoProyecto) e.tipoProyecto = 'Indica el tipo de proyecto.';
    if (!d.distrito.trim()) e.distrito = 'Indica el distrito o localidad de la obra.';
  }
  if (paso === 2) {
    if (d.descripcion.trim().length < 15)
      e.descripcion = 'Cuéntanos brevemente qué necesitas (mínimo 15 caracteres).';
    if (!d.acepta) e.acepta = 'Debes aceptar el tratamiento de tus datos para continuar.';
  }
  return e;
}

export const normalizarTelefono = (t) => `+51 ${limpiarTel(t)}`.replace(/(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
