// Catálogo de proyectos. Cada proyecto agrupa las imágenes que le corresponden.
// Para agregar uno nuevo: copia las fotos a /public/imagenes/proyectos/<carpeta>/, corre
// `node scripts/gen-imagenes.mjs` y añade un objeto aquí.

import sizes from "./imagenes.json";

export type Categoria = "vivienda" | "interiores" | "educativo" | "infraestructura";

export const CATEGORIAS: { id: Categoria | "todos"; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "vivienda", label: "Vivienda" },
  { id: "interiores", label: "Interiores" },
  { id: "educativo", label: "Obras educativas" },
  { id: "infraestructura", label: "Infraestructura" },
];

export type Imagen = { src: string; w: number; h: number; alt: string };

export type Proyecto = {
  id: string;
  titulo: string;
  categoria: Categoria;
  descripcion: string;
  etiqueta: string; // texto corto sobre la tarjeta (tipo de trabajo)
  servicio: string; // id de servicio para precargar el formulario de cotización
  imagenes: Imagen[];
};

const S = sizes as Record<string, [number, number]>;

function img(carpeta: string, n: number, alt: string): Imagen {
  const src = `/imagenes/proyectos/${carpeta}/${n}.webp`;
  const dim = S[src];
  if (!dim) throw new Error(`Imagen no indexada: ${src}`);
  return { src, w: dim[0], h: dim[1], alt };
}

export const PROYECTOS: Proyecto[] = [
  // ───────── VIVIENDA (renders de fachada; las parejas día/noche son el mismo proyecto) ─────────
  {
    id: "casa-pergola",
    titulo: "Vivienda con terraza y pérgola",
    categoria: "vivienda",
    etiqueta: "Residencial · 3 niveles",
    descripcion:
      "Volúmenes en gris y blanco, revestimiento de madera, terraza con pérgola y cochera. Se muestra de día y de noche.",
    servicio: "arq-residencial",
    imagenes: [
      img("viv-6", 1, "Vivienda con terraza y pérgola, vista diurna"),
      img("viv-10", 1, "Vivienda con terraza y pérgola, vista nocturna"),
    ],
  },
  {
    id: "casa-madera",
    titulo: "Vivienda con balcón en madera",
    categoria: "vivienda",
    etiqueta: "Residencial · 2 niveles",
    descripcion: "Fachada esquinera con panel de madera iluminado, ventanas amplias y cochera integrada.",
    servicio: "arq-residencial",
    imagenes: [
      img("viv-1", 1, "Vivienda esquinera con panel de madera, vista diurna"),
      img("viv-2", 1, "Vivienda esquinera con panel de madera, vista nocturna"),
    ],
  },
  {
    id: "casa-cubo",
    titulo: "Vivienda de volúmenes contemporáneos",
    categoria: "vivienda",
    etiqueta: "Residencial · 2 niveles",
    descripcion: "Composición de cubos blancos con torre de madera y reja metálica. Vista diurna y nocturna.",
    servicio: "arq-residencial",
    imagenes: [
      img("viv-7", 1, "Vivienda de volúmenes contemporáneos, vista diurna"),
      img("viv-9", 1, "Vivienda de volúmenes contemporáneos, vista nocturna"),
    ],
  },
  {
    id: "casa-ladrillo",
    titulo: "Vivienda con fachada en tono cobre",
    categoria: "vivienda",
    etiqueta: "Residencial · 3 niveles",
    descripcion: "Fachada de líneas limpias con volumen revestido y celosía vertical.",
    servicio: "arq-residencial",
    imagenes: [img("viv-3", 1, "Vivienda con fachada revestida en tono cobre")],
  },
  {
    id: "edificio-multifamiliar",
    titulo: "Edificio multifamiliar con balcones",
    categoria: "vivienda",
    etiqueta: "Multifamiliar · 4 niveles",
    descripcion: "Departamentos con balcones corridos, franjas de madera y cochera en primer nivel.",
    servicio: "arq-residencial",
    imagenes: [img("viv-4", 1, "Edificio multifamiliar de cuatro niveles con balcones")],
  },
  {
    id: "edificio-torre",
    titulo: "Edificio residencial con torre de circulación",
    categoria: "vivienda",
    etiqueta: "Multifamiliar · 4 niveles",
    descripcion: "Volumen esbelto con núcleo oscuro, balcones y acabados en madera.",
    servicio: "arq-residencial",
    imagenes: [img("viv-5", 1, "Edificio residencial con torre de circulación")],
  },
  {
    id: "casa-terraza-verde",
    titulo: "Vivienda con ventanal y azotea verde",
    categoria: "vivienda",
    etiqueta: "Residencial · 2 niveles",
    descripcion: "Marco volumétrico en el ventanal principal, puerta en madera y azotea con vegetación.",
    servicio: "arq-residencial",
    imagenes: [img("viv-8", 1, "Vivienda con ventanal enmarcado y azotea verde")],
  },

  // ───────── INTERIORES (renders agrupados por ambiente) ─────────
  {
    id: "int-salas",
    titulo: "Salas y áreas de estar",
    categoria: "interiores",
    etiqueta: "Diseño interior",
    descripcion: "Paneles de TV con listones de madera, iluminación LED indirecta y escaleras integradas.",
    servicio: "arq-interior",
    imagenes: [
      img("int-2", 1, "Sala con escalera y panel de TV"),
      img("int-22", 1, "Sala y comedor integrados"),
      img("int-23", 1, "Sala con panel de TV en madera"),
      img("int-26", 1, "Sala amplia con iluminación perimetral"),
      img("int-17", 1, "Sala con vista al patio interior"),
      img("int-12", 1, "Mueble de TV junto a la escalera"),
    ],
  },
  {
    id: "int-cocinas",
    titulo: "Cocinas con isla y mármol",
    categoria: "interiores",
    etiqueta: "Diseño interior",
    descripcion: "Muebles altos en blanco, encimeras oscuras, revestimiento veteado e iluminación bajo gabinete.",
    servicio: "arq-interior",
    imagenes: [
      img("int-4", 1, "Cocina con isla y piso de mármol"),
      img("int-5", 1, "Cocina con muebles blancos y encimera oscura"),
      img("int-7", 1, "Cocina con barra y taburetes"),
    ],
  },
  {
    id: "int-comedor",
    titulo: "Comedor, patio interior y recibidor",
    categoria: "interiores",
    etiqueta: "Diseño interior",
    descripcion: "Espacios que conectan con la luz natural: comedor, jardín interior y recibidor con espejo circular.",
    servicio: "arq-interior",
    imagenes: [
      img("int-6", 1, "Comedor con cocina integrada"),
      img("int-15", 1, "Patio interior con vegetación"),
      img("int-16", 1, "Recibidor con espejo circular y listones de madera"),
    ],
  },
  {
    id: "int-dormitorios",
    titulo: "Dormitorios",
    categoria: "interiores",
    etiqueta: "Diseño interior",
    descripcion: "Cabeceras en madera, escritorios integrados, iluminación cálida y gamas de color suaves.",
    servicio: "arq-interior",
    imagenes: [
      img("int-11", 1, "Dormitorio principal"),
      img("int-24", 1, "Dormitorio con cabecera tapizada"),
      img("int-25", 1, "Dormitorio con listones de madera y cortinas"),
      img("int-27", 1, "Dormitorio con ventana panorámica"),
      img("int-3", 1, "Dormitorio con TV y walk-in closet"),
      img("int-8", 1, "Dormitorio con escritorio integrado"),
      img("int-9", 1, "Dormitorio con pared azul"),
      img("int-10", 1, "Dormitorio con vitrina y TV"),
    ],
  },
  {
    id: "int-banos",
    titulo: "Baños en porcelanato veteado",
    categoria: "interiores",
    etiqueta: "Diseño interior",
    descripcion: "Mamparas de vidrio, mobiliario flotante en madera y espejos con iluminación LED.",
    servicio: "arq-interior",
    imagenes: [
      img("int-18", 1, "Baño con ducha de vidrio"),
      img("int-19", 1, "Baño con lavamanos flotante"),
      img("int-20", 1, "Baño con inodoro suspendido"),
    ],
  },
  {
    id: "int-vestidor",
    titulo: "Vestidores y zonas de estudio",
    categoria: "interiores",
    etiqueta: "Diseño interior",
    descripcion: "Vestidores con vitrinas, escritorios integrados y rincones de lectura.",
    servicio: "arq-interior",
    imagenes: [
      img("int-21", 1, "Vestidor con tocador"),
      img("int-28", 1, "Walk-in closet"),
      img("int-13", 1, "Estudio con escritorio y chimenea"),
      img("int-14", 1, "Rincón de lectura"),
    ],
  },

  // ───────── OBRAS EDUCATIVAS (fotos reales de obra) ─────────
  {
    id: "edu-aulas",
    titulo: "Aulas: tabiquería y cielo raso en drywall",
    categoria: "educativo",
    etiqueta: "Adecuación de ambientes",
    descripcion: "Instalación de tabiquería y cielo raso de drywall en aulas de colegio, hasta su entrega equipada.",
    servicio: "con-drywall",
    imagenes: [
      img("edu-1", 1, "Cielo raso de drywall en aula"),
      img("edu-1", 2, "Tabiquería de drywall en aula"),
      img("edu-6", 1, "Aula terminada y equipada"),
    ],
  },
  {
    id: "edu-canalizacion",
    titulo: "Canalización eléctrica en pisos de aula",
    categoria: "educativo",
    etiqueta: "Instalaciones",
    descripcion: "Trazo y corte de piso para puntos de tomacorrientes y tendido de cableado.",
    servicio: "con-obra-nueva",
    imagenes: [
      img("edu-4", 1, "Corte de piso para canalización eléctrica"),
      img("edu-4", 2, "Trabajos de acabado en piso de aula"),
      img("edu-5", 1, "Personal de obra en aula durante la intervención"),
    ],
  },
  {
    id: "edu-ssh",
    titulo: "SS.HH. accesibles y lactario",
    categoria: "educativo",
    etiqueta: "Adecuación de ambientes",
    descripcion: "Servicios higiénicos para personas con discapacidad y ambiente de lactario con mobiliario a medida.",
    servicio: "arq-remodelaciones",
    imagenes: [
      img("int-1", 1, "Servicios higiénicos accesibles con barras de apoyo"),
      img("int-1", 2, "SS.HH. con ventanal y aparatos sanitarios"),
      img("int-1", 3, "Lactario con mueble y lavatorio"),
    ],
  },
  {
    id: "edu-terraza",
    titulo: "Reparación de piso en terraza",
    categoria: "educativo",
    etiqueta: "Mantenimiento de obra civil",
    descripcion: "Trabajos de reparación y nivelación de acabados en terraza de institución educativa.",
    servicio: "ing-mantenimiento",
    imagenes: [img("edu-2", 1, "Reparación de piso en terraza")],
  },
  {
    id: "edu-columnas",
    titulo: "Protección y señalización en columnas",
    categoria: "educativo",
    etiqueta: "Seguridad",
    descripcion: "Pintado de líneas amarillas y protección de columnas metálicas en zonas de circulación.",
    servicio: "con-estructuras",
    imagenes: [img("edu-7", 1, "Columnas metálicas con protección amarilla y negra")],
  },
  {
    id: "edu-depositos",
    titulo: "Depósitos y cubículos equipados",
    categoria: "educativo",
    etiqueta: "Acondicionamiento",
    descripcion: "Acondicionamiento de depósitos con estantería metálica y cubículos de servicio.",
    servicio: "con-obra-nueva",
    imagenes: [
      img("est-3", 1, "Depósito con estantería metálica"),
      img("est-3", 2, "Depósito terminado con estante"),
      img("est-3", 3, "Estantería en ambiente pintado"),
      img("est-2", 1, "Cubículo con estructura metálica"),
    ],
  },

  // ───────── INFRAESTRUCTURA ─────────
  {
    id: "infra-cobertura",
    titulo: "Pasadizo con cobertura metálica ligera",
    categoria: "infraestructura",
    etiqueta: "Estructuras metálicas",
    descripcion: "Estructura metálica con cobertura tensada y protección amarilla en columnas, con iluminación nocturna.",
    servicio: "con-estructuras",
    imagenes: [img("est-1", 1, "Pasadizo con cobertura metálica tensada")],
  },
  {
    id: "infra-hdpe",
    titulo: "Tubería HDPE y cámaras de transición",
    categoria: "infraestructura",
    etiqueta: "Obra hidráulica · Tarata",
    descripcion:
      "Reparación de tubería HDPE y construcción de cámaras de transición en el canal de riego Londaya, Tarata.",
    servicio: "ing-mantenimiento",
    imagenes: [img("hid-1", 1, "Tubería corrugada HDPE instalada en zanja")],
  },
];

export const HERO = {
  src: "/imagenes/marca/hero-obra.webp",
  w: S["/imagenes/marca/hero-obra.webp"][0],
  h: S["/imagenes/marca/hero-obra.webp"][1],
};
export const PORTADA = {
  src: "/imagenes/marca/brochure-portada.webp",
  w: S["/imagenes/marca/brochure-portada.webp"][0],
  h: S["/imagenes/marca/brochure-portada.webp"][1],
};
