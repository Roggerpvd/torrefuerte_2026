// Datos institucionales tomados del brochure de Torre Fuerte.
// Edita aquí y se actualiza en toda la web.

export const EMPRESA = {
  nombre: 'Torre Fuerte',
  razonSocial: 'Torre Fuerte Arquitectos e Ingenieros SAC',
  ruc: '20606538830',
  direccion: 'Urb. Monte Verde III Etapa C-09, Tacna',
  correo: 'torrefuertearquitectos@gmail.com',
  telefonos: [
    { texto: '997 443 458', tel: '+51997443458' },
    { texto: '952 916 986', tel: '+51952916986' },
  ],
  // Número al que llegan los mensajes de WhatsApp (formato internacional, sin +)
  whatsapp: '51997443458',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Urb.+Monte+Verde+III+Etapa+C-09+Tacna',
  lema: 'Diseño · Construcción · Supervisión',
  cita: {
    texto:
      'La construcción es la lengua materna del arquitecto/ingeniero; un arquitecto/ingeniero es un poeta que piensa y habla en el idioma de la construcción.',
    autor: 'Auguste Perret',
  },
};

// Cifras calculadas a partir de los "Servicios ejecutados" del brochure.
export const CIFRAS = [
  { valor: 13, sufijo: '', etiqueta: 'Servicios ejecutados' },
  { valor: 5, sufijo: '', etiqueta: 'Clientes públicos y privados' },
  { valor: 3, sufijo: '', etiqueta: 'Regiones: Tacna, Moquegua y Arequipa' },
  { valor: 3, sufijo: '', etiqueta: 'Áreas integradas: diseño, obra y supervisión' },
];

export const VALORES = [
  { titulo: 'Calidad', texto: 'Altos estándares técnicos en cada etapa del proyecto.' },
  { titulo: 'Objetividad', texto: 'Presupuestos y alcances claros, sin sorpresas.' },
  { titulo: 'Innovación', texto: 'Soluciones actuales para las necesidades más exigentes.' },
  { titulo: 'Cumplimiento', texto: 'Plazos acordados y ética seria y responsable.' },
];

export const PROCESO = [
  {
    titulo: 'Envías tu solicitud',
    texto: 'Completas el formulario con los datos técnicos de tu proyecto: servicio, ubicación, áreas y plazos.',
  },
  {
    titulo: 'Revisión técnica',
    texto: 'Nuestro equipo evalúa el alcance y, si hace falta, coordina una visita técnica al terreno u obra.',
  },
  {
    titulo: 'Cotización',
    texto: 'Recibes una propuesta con alcance, presupuesto y cronograma para tu aprobación.',
  },
  {
    titulo: 'Ejecución y supervisión',
    texto: 'Diseñamos, construimos o supervisamos con control de calidad y cumplimiento de plazos.',
  },
];
