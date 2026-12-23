// Validación y limpieza de la solicitud pública (el navegador no es de fiar).

const TEXTOS = {
  nombre: 120, documento: 20, empresa: 160, telefono: 30, correo: 160,
  contactoPreferido: 20, horario: 20, tipoProyecto: 40, estadoInmueble: 40,
  departamento: 60, provincia: 80, distrito: 120, direccion: 200,
  areaTerreno: 20, areaConstruida: 20, pisos: 10, presupuesto: 40, plazo: 40,
  inicio: 20, enlace: 300, descripcion: 4000,
};
const LISTAS = { servicios: 30, documentos: 20 };

const limpiar = (v, max) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '';

export function validarSolicitud(b) {
  if (!b || typeof b !== 'object') return { ok: false, error: 'Solicitud inválida.' };

  const d = {};
  for (const [campo, max] of Object.entries(TEXTOS)) d[campo] = limpiar(b[campo], max);
  for (const [campo, max] of Object.entries(LISTAS)) {
    d[campo] = Array.isArray(b[campo])
      ? b[campo].filter((x) => typeof x === 'string').map((x) => limpiar(x, 80)).filter(Boolean).slice(0, max)
      : [];
  }
  d.visitaTecnica = b.visitaTecnica === true;
  if (d.enlace && !/^https?:\/\//i.test(d.enlace)) d.enlace = '';

  const tel = d.telefono.replace(/[\s()-]/g, '').replace(/^\+?51/, '');
  if (d.nombre.length < 3) return { ok: false, error: 'Falta el nombre.' };
  if (!/^9\d{8}$/.test(tel)) return { ok: false, error: 'Celular inválido.' };
  if (d.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.correo)) return { ok: false, error: 'Correo inválido.' };
  if (!d.servicios.length) return { ok: false, error: 'Elige al menos un servicio.' };
  if (!d.tipoProyecto || !d.distrito) return { ok: false, error: 'Faltan datos del proyecto.' };
  if (d.descripcion.length < 15) return { ok: false, error: 'La descripción es muy corta.' };
  if (b.acepta !== true) return { ok: false, error: 'Falta aceptar el tratamiento de datos.' };

  d.telefono = `+51 ${tel}`.replace(/(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
  return { ok: true, datos: d, folio: typeof b.folio === 'string' ? b.folio : undefined };
}
