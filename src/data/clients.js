// Trayectoria condensada a partir de "Servicios ejecutados" del brochure.
// `logo` es opcional. `mostrarLogo: false` oculta el logo sin borrar el archivo.

export const CLIENTES = [
  {
    id: 'colegios-peruanos',
    nombre: 'Colegios Peruanos S.A.',
    marca: 'Innova Schools',
    logo: '/imagenes/marca/innova.png',
    mostrarLogo: true,
    obras: [
      'Supervisión de ampliación de aulas · Sede Tacna 02 (Pocollay)',
      'Adecuación de lactario y SS.HH. para personas con discapacidad · Tacna 02',
      'Adecuación de ambientes · Sede Tacna 02 (Pocollay)',
      'Adecuación de ambientes · Sede Tacna 01',
      'Estructura metálica y toldo · Sede Moquegua (fundo El Gramadal)',
      'Adecuación de ambientes · Sede Moquegua (fundo El Gramadal)',
      'Mantenimiento de cielo raso y drenaje pluvial en comedor · Arequipa 02 (Cerro Colorado)',
    ],
  },
  {
    id: 'tarata',
    nombre: 'Municipalidad Provincial de Tarata',
    marca: 'Sector público · Tacna',
    obras: [
      'Reparación de tubería HDPE y cámaras de transición en el canal de riego Londaya',
      'Mantenimiento de ambientes de la Biblioteca Pública del distrito de Tarata',
      'Reparación de la planta de tratamiento de aguas residuales del P.J. Juan Velasco Alvarado',
    ],
  },
  {
    id: 'wayra',
    nombre: 'Wayra Inmobiliaria SAC',
    marca: 'Sector privado · Moquegua',
    obras: ['Ampliación del colegio Innova Schools · Sede Moquegua'],
  },
  {
    id: 'legionario',
    nombre: 'Consorcio Legionario',
    marca: 'Sector público · Tacna',
    obras: ['Mejoramiento de la sede central del Gobierno Regional de Tacna'],
  },
  {
    id: 'varcoc',
    nombre: 'Varcoc Ingenieros SAC',
    marca: 'Obra: Corporación ADC · Tacna',
    obras: ['Desmontaje de cobertura metálica semicircular de la Corporación ADC'],
  },
];

// Logo disponible en el .rar, pero NO aparece en el brochure: se deja oculto
// hasta confirmar que es un cliente de Torre Fuerte.
export const LOGOS_EXTRA = [
  { nombre: 'Imagina School', logo: '/imagenes/marca/imaginaschool.png', mostrar: false },
];
