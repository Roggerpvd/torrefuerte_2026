// Opciones del formulario de cotización. Pensadas para que el ingeniero tenga
// lo necesario para dimensionar el trabajo en el primer contacto.

export const TIPOS_PROYECTO = [
  { id: 'residencial', nombre: 'Vivienda / residencial' },
  { id: 'comercial', nombre: 'Comercial / oficinas' },
  { id: 'educativo', nombre: 'Educativo' },
  { id: 'industrial', nombre: 'Industrial / minero' },
  { id: 'publico', nombre: 'Obra pública / municipal' },
  { id: 'otro', nombre: 'Otro' },
];

export const ESTADOS_INMUEBLE = [
  { id: 'terreno', nombre: 'Terreno libre' },
  { id: 'existente', nombre: 'Edificación existente' },
  { id: 'obra', nombre: 'Obra en curso' },
  { id: 'idea', nombre: 'Aún no tengo terreno' },
];

export const DOCUMENTOS = [
  { id: 'planos-arq', nombre: 'Planos de arquitectura' },
  { id: 'planos-est', nombre: 'Planos de estructuras' },
  { id: 'estudio-suelos', nombre: 'Estudio de suelos' },
  { id: 'titulo', nombre: 'Título de propiedad / minuta' },
  { id: 'licencia', nombre: 'Licencia o conformidad municipal' },
  { id: 'expediente', nombre: 'Expediente técnico' },
  { id: 'ninguno', nombre: 'No cuento con documentos' },
];

export const PRESUPUESTOS = [
  { id: 'definir', nombre: 'Aún por definir' },
  { id: 'menos-50', nombre: 'Menos de S/ 50 000' },
  { id: '50-150', nombre: 'S/ 50 000 – 150 000' },
  { id: '150-500', nombre: 'S/ 150 000 – 500 000' },
  { id: 'mas-500', nombre: 'Más de S/ 500 000' },
];

export const PLAZOS = [
  { id: 'urgente', nombre: 'Urgente (menos de 1 mes)' },
  { id: '1-3', nombre: '1 a 3 meses' },
  { id: '3-6', nombre: '3 a 6 meses' },
  { id: 'flexible', nombre: 'Flexible' },
];

export const CONTACTO_PREFERIDO = [
  { id: 'whatsapp', nombre: 'WhatsApp' },
  { id: 'llamada', nombre: 'Llamada' },
  { id: 'correo', nombre: 'Correo' },
];

export const HORARIOS = [
  { id: 'manana', nombre: 'Mañana' },
  { id: 'tarde', nombre: 'Tarde' },
  { id: 'cualquiera', nombre: 'Cualquier hora' },
];

export const DEPARTAMENTOS = [
  'Tacna',
  'Moquegua',
  'Arequipa',
  'Puno',
  'Cusco',
  'Ica',
  'Lima',
  'Otro',
];

export const nombreDe = (lista, id) => lista.find((x) => x.id === id)?.nombre ?? id ?? '';
