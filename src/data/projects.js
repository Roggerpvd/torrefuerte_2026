// Catálogo de proyectos y su asociación con las imágenes de /public/imagenes/proyectos.
//
// Prefijos de carpeta en el .rar:
//   viv-N  → renders de viviendas (arquitectura residencial)
//   int-N  → diseño interior (int-1 son fotos reales de obra educativa)
//   edu-N  → fotos de obra en colegios Innova Schools
//   est-N  → estructuras metálicas / depósitos
//   hid-N  → obra hidráulica (Tarata)
//
// Cada imagen tiene una miniatura "-sm.webp" para las grillas; la versión
// grande se carga solo al abrir la galería.
//
// NOTA: la asociación de las fotos edu-* con una sede concreta es inferida a partir
// de las descripciones del brochure. Ajusta `titulo`/`sede` si algún dato no coincide.

export const CATEGORIAS = [
  { id: 'todos', nombre: 'Todos' },
  { id: 'residencial', nombre: 'Residencial' },
  { id: 'interior', nombre: 'Diseño interior' },
  { id: 'educativo', nombre: 'Educativo' },
  { id: 'estructuras', nombre: 'Estructuras metálicas' },
  { id: 'hidraulica', nombre: 'Obras hidráulicas' },
];

const p = (carpeta, n = 1) => `/imagenes/proyectos/${carpeta}/${n}.webp`;
const img = (carpeta, n, alt) => ({ src: p(carpeta, n), alt });

export const PROYECTOS = [
  // ───────── RESIDENCIAL (renders) ─────────
  {
    id: 'viv-01',
    categoria: 'residencial',
    tipo: 'Render · Vivienda',
    titulo: 'Vivienda de dos niveles con volumen en madera',
    descripcion:
      'Fachada con volumen en voladizo revestido en madera y cochera integrada. Vista diurna y nocturna.',
    servicio: 'Diseño arquitectónico',
    servicios: ['arq-residencial'],
    tipoProyecto: 'residencial',
    imagenes: [
      img('viv-1', 1, 'Vivienda con volumen en madera, vista de día'),
      img('viv-2', 1, 'Vivienda con volumen en madera, vista de noche'),
    ],
  },
  {
    id: 'viv-02',
    categoria: 'residencial',
    tipo: 'Render · Vivienda',
    titulo: 'Vivienda con paño oxidado y lamas verticales',
    descripcion:
      'Composición de volúmenes con paño metálico color óxido, lamas verticales y acceso en madera.',
    servicio: 'Diseño arquitectónico',
    servicios: ['arq-residencial'],
    tipoProyecto: 'residencial',
    imagenes: [img('viv-3', 1, 'Vivienda con paño metálico color óxido y lamas verticales')],
  },
  {
    id: 'viv-03',
    categoria: 'residencial',
    tipo: 'Render · Multifamiliar',
    titulo: 'Edificio de departamentos con balcones',
    descripcion:
      'Edificio multifamiliar de varios niveles con balcones, revestimiento en piedra y cochera en planta baja.',
    servicio: 'Diseño arquitectónico',
    servicios: ['arq-residencial'],
    tipoProyecto: 'residencial',
    imagenes: [img('viv-4', 1, 'Edificio multifamiliar con balcones y cochera')],
  },
  {
    id: 'viv-04',
    categoria: 'residencial',
    tipo: 'Render · Multifamiliar',
    titulo: 'Edificio angosto con volumen negro y madera',
    descripcion:
      'Solución vertical para lote angosto: balcones, ventanal continuo y contraste entre madera y volumen oscuro.',
    servicio: 'Diseño arquitectónico',
    servicios: ['arq-residencial'],
    tipoProyecto: 'residencial',
    imagenes: [img('viv-5', 1, 'Edificio angosto con volumen negro y madera')],
  },
  {
    id: 'viv-05',
    categoria: 'residencial',
    tipo: 'Render · Vivienda',
    titulo: 'Vivienda con terraza techada y pérgola',
    descripcion:
      'Terraza superior con pérgola de madera y cobertura ligera, ventanales amplios y acabados en gris y madera.',
    servicio: 'Diseño arquitectónico',
    servicios: ['arq-residencial', 'con-coberturas'],
    tipoProyecto: 'residencial',
    imagenes: [
      img('viv-6', 1, 'Vivienda con terraza y pérgola, vista de día'),
      img('viv-10', 1, 'Vivienda con terraza y pérgola, vista de noche'),
    ],
  },
  {
    id: 'viv-06',
    categoria: 'residencial',
    tipo: 'Render · Vivienda',
    titulo: 'Vivienda de volúmenes blancos y portón perforado',
    descripcion:
      'Volúmenes en blanco y grafito con portón metálico perforado y puerta en madera. Vista diurna y nocturna.',
    servicio: 'Diseño arquitectónico',
    servicios: ['arq-residencial'],
    tipoProyecto: 'residencial',
    imagenes: [
      img('viv-7', 1, 'Vivienda de volúmenes blancos, vista de día'),
      img('viv-9', 1, 'Vivienda de volúmenes blancos, vista de noche'),
    ],
  },
  {
    id: 'viv-07',
    categoria: 'residencial',
    tipo: 'Render · Vivienda',
    titulo: 'Vivienda con ventana volada y jardinera en azotea',
    descripcion:
      'Fachada gris con ventana en voladizo, revestimiento texturizado y vegetación en azotea.',
    servicio: 'Diseño arquitectónico',
    servicios: ['arq-residencial'],
    tipoProyecto: 'residencial',
    imagenes: [img('viv-8', 1, 'Vivienda con ventana volada y jardinera en azotea')],
  },

  // ───────── DISEÑO INTERIOR (renders) ─────────
  {
    id: 'int-salas',
    categoria: 'interior',
    tipo: 'Render · Interior',
    titulo: 'Salas y comedores',
    descripcion:
      'Muebles de TV en madera y piedra, escaleras con lamas, iluminación indirecta y ambientes integrados.',
    servicio: 'Diseño interior',
    servicios: ['arq-interior'],
    tipoProyecto: 'residencial',
    imagenes: [
      img('int-17', 1, 'Sala-comedor amplia'),
      img('int-22', 1, 'Sala y comedor integrados'),
      img('int-26', 1, 'Sala con cielo raso iluminado'),
      img('int-23', 1, 'Sala alargada con mueble de TV'),
      img('int-2', 1, 'Sala con escalera y mueble de TV'),
      img('int-12', 1, 'Escalera con lamas de madera y mueble de TV'),
      img('int-6', 1, 'Comedor con mesa de seis sillas'),
    ],
  },
  {
    id: 'int-cocinas',
    categoria: 'interior',
    tipo: 'Render · Interior',
    titulo: 'Cocinas',
    descripcion:
      'Cocinas con mobiliario blanco, encimeras y barras en piedra oscura, e iluminación bajo gabinete.',
    servicio: 'Diseño interior',
    servicios: ['arq-interior'],
    tipoProyecto: 'residencial',
    imagenes: [
      img('int-7', 1, 'Cocina con barra de desayuno'),
      img('int-4', 1, 'Cocina lineal con piso de mármol'),
      img('int-5', 1, 'Cocina con campana y horno empotrado'),
      img('int-15', 1, 'Cocina con patio interior vidriado'),
    ],
  },
  {
    id: 'int-dormitorios',
    categoria: 'interior',
    tipo: 'Render · Interior',
    titulo: 'Dormitorios',
    descripcion:
      'Dormitorios con cabeceras en madera, paredes de color, zona de estudio y buena iluminación natural.',
    servicio: 'Diseño interior',
    servicios: ['arq-interior'],
    tipoProyecto: 'residencial',
    imagenes: [
      img('int-27', 1, 'Dormitorio principal con ventana'),
      img('int-25', 1, 'Dormitorio con cabecera de lamas'),
      img('int-24', 1, 'Dormitorio con lámpara de pared'),
      img('int-3', 1, 'Dormitorio con TV y vestidor'),
      img('int-10', 1, 'Dormitorio con vitrina'),
      img('int-11', 1, 'Dormitorio con sillón'),
      img('int-9', 1, 'Dormitorio con pared azul'),
      img('int-8', 1, 'Dormitorio con escritorio'),
    ],
  },
  {
    id: 'int-banos',
    categoria: 'interior',
    tipo: 'Render · Interior',
    titulo: 'Baños',
    descripcion:
      'Baños con revestimiento tipo mármol, lavatorios flotantes en madera y mamparas de vidrio.',
    servicio: 'Diseño interior',
    servicios: ['arq-interior'],
    tipoProyecto: 'residencial',
    imagenes: [
      img('int-18', 1, 'Baño con ducha de vidrio'),
      img('int-19', 1, 'Baño con lavatorio flotante'),
      img('int-20', 1, 'Baño con inodoro suspendido'),
    ],
  },
  {
    id: 'int-estudios',
    categoria: 'interior',
    tipo: 'Render · Interior',
    titulo: 'Estudios, recibidor y vestidores',
    descripcion:
      'Espacios de trabajo y circulación con carpintería a medida, vitrinas iluminadas y detalles en espejo.',
    servicio: 'Diseño interior',
    servicios: ['arq-interior'],
    tipoProyecto: 'residencial',
    imagenes: [
      img('int-13', 1, 'Estudio con escritorio y biblioteca'),
      img('int-14', 1, 'Sala de lectura con sillón'),
      img('int-16', 1, 'Recibidor con espejo circular'),
      img('int-21', 1, 'Vestidor y tocador'),
      img('int-28', 1, 'Vestidor con vitrinas'),
    ],
  },

  // ───────── EDUCATIVO (obras reales · Innova Schools) ─────────
  {
    id: 'edu-tacna02-ambientes',
    categoria: 'educativo',
    tipo: 'Obra ejecutada',
    titulo: 'Adecuación de ambientes en Innova Schools Tacna 02',
    cliente: 'Colegios Peruanos S.A.',
    ubicacion: 'Pocollay, Tacna',
    descripcion:
      'Trazo y corte de piso para puntos eléctricos, tabiquería, pintura y protección de columnas metálicas.',
    servicio: 'Construcción y remodelación',
    servicios: ['arq-remodelaciones', 'con-drywall'],
    tipoProyecto: 'educativo',
    imagenes: [
      img('edu-7', 1, 'Columnas metálicas con señalización amarilla y negra'),
      img('edu-3', 1, 'Corte de piso para instalaciones eléctricas'),
      img('edu-4', 1, 'Zanja para puntos de tomacorrientes en aula'),
      img('edu-4', 2, 'Trabajos de acondicionamiento en ambiente'),
      img('edu-5', 1, 'Cuadrilla trabajando en ambiente de aula'),
    ],
  },
  {
    id: 'edu-tacna02-sshh',
    categoria: 'educativo',
    tipo: 'Obra ejecutada',
    titulo: 'SS.HH. accesible y lactario en Innova Schools Tacna 02',
    cliente: 'Colegios Peruanos S.A.',
    ubicacion: 'Pocollay, Tacna',
    descripcion:
      'Servicios higiénicos para personas con discapacidad con barras de apoyo y un lactario equipado.',
    servicio: 'Construcción y remodelación',
    servicios: ['arq-remodelaciones', 'con-drywall'],
    tipoProyecto: 'educativo',
    imagenes: [
      img('int-1', 1, 'SS.HH. para personas con discapacidad'),
      img('int-1', 2, 'SS.HH. con barras de apoyo y ventanal'),
      img('int-1', 3, 'Lactario con mobiliario y lavadero'),
    ],
  },
  {
    id: 'edu-arequipa02-cieloraso',
    categoria: 'educativo',
    tipo: 'Obra ejecutada',
    titulo: 'Cielo raso y drenaje pluvial en Innova Schools Arequipa 02',
    cliente: 'Colegios Peruanos S.A.',
    ubicacion: 'Cerro Colorado, Arequipa',
    descripcion:
      'Mantenimiento de cielo raso y acondicionamiento del drenaje pluvial en la zona del comedor.',
    servicio: 'Mantenimiento de obra civil',
    servicios: ['ing-mant-civil'],
    tipoProyecto: 'educativo',
    imagenes: [
      img('edu-1', 1, 'Trabajos de cielo raso en ambiente amplio'),
      img('edu-2', 1, 'Terraza con trabajos de drenaje'),
    ],
  },
  {
    id: 'edu-aulas',
    categoria: 'educativo',
    tipo: 'Obra ejecutada',
    titulo: 'Acondicionamiento de aulas en Innova Schools',
    cliente: 'Colegios Peruanos S.A.',
    descripcion:
      'Tabiquería ligera con vidrio y acabados para dejar aulas listas para el uso escolar.',
    servicio: 'Sistema drywall',
    servicios: ['con-drywall'],
    tipoProyecto: 'educativo',
    imagenes: [
      img('edu-1', 2, 'Tabique ligero con vidrio en aula'),
      img('edu-6', 1, 'Aula terminada con mobiliario escolar'),
    ],
  },

  // ───────── ESTRUCTURAS METÁLICAS ─────────
  {
    id: 'est-toldo',
    categoria: 'estructuras',
    tipo: 'Obra ejecutada',
    titulo: 'Estructura metálica y toldo de lona en Innova Schools Moquegua',
    cliente: 'Colegios Peruanos S.A.',
    ubicacion: 'Fundo El Gramadal, Moquegua',
    descripcion:
      'Instalación de estructura metálica con cobertura tensada para circulación techada, con columnas señalizadas.',
    servicio: 'Estructuras metálicas',
    servicios: ['con-coberturas'],
    tipoProyecto: 'educativo',
    imagenes: [img('est-1', 1, 'Pasillo techado con estructura metálica y lona, de noche')],
  },
  {
    id: 'est-depositos',
    categoria: 'estructuras',
    tipo: 'Obra ejecutada',
    titulo: 'Depósitos y estantería metálica',
    descripcion:
      'Acondicionamiento de depósitos con estantería metálica, cerramientos ligeros y acabados limpios.',
    servicio: 'Estructuras metálicas',
    servicios: ['con-coberturas', 'con-drywall'],
    tipoProyecto: 'comercial',
    imagenes: [
      img('est-3', 1, 'Depósito con estantería metálica'),
      img('est-3', 2, 'Ambiente de almacén con estante'),
      img('est-3', 3, 'Estante metálico de cuatro niveles'),
      img('est-2', 1, 'Estructura ligera en ambiente interior'),
    ],
  },

  // ───────── HIDRÁULICA ─────────
  {
    id: 'hid-tarata',
    categoria: 'hidraulica',
    tipo: 'Obra ejecutada',
    titulo: 'Cambio de tubería HDPE y cámaras de transición en Tarata',
    cliente: 'Municipalidad Provincial de Tarata',
    ubicacion: 'Canal de riego Londaya, Tarata, Tacna',
    descripcion:
      'Reparación de tubería HDPE corrugada y construcción de cámaras de transición para la comisión de regantes.',
    servicio: 'Obra civil',
    servicios: ['ing-mant-civil', 'con-obra-nueva'],
    tipoProyecto: 'otro',
    imagenes: [img('hid-1', 1, 'Tubería HDPE corrugada instalada junto al canal de riego')],
  },
];

// Solo las fotos incluidas en la web tienen versión pequeña
export const miniatura = (src) => (src.startsWith('/imagenes/') ? src.replace(/\.webp$/, '-sm.webp') : src);

export const contarPorCategoria = (id) =>
  id === 'todos' ? PROYECTOS.length : PROYECTOS.filter((x) => x.categoria === id).length;
