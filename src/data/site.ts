// Datos institucionales (fuente: brochure Torre Fuerte). Edita aquí y se actualiza toda la web.

export const SITE = {
  nombre: "Torre Fuerte",
  subtitulo: "Arquitectos e Ingenieros",
  razonSocial: "Torre Fuerte Arquitectos e Ingenieros SAC",
  ruc: "20606538830",
  direccion: "Urb. Monte Verde III Etapa C-09 · Tacna, Perú",
  email: "torrefuertearquitectos@gmail.com",
  telefonos: [
    { label: "997 443 458", tel: "51997443458" },
    { label: "952 916 986", tel: "51952916986" },
  ],
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "51997443458",
  lema: "Diseño · Construcción · Supervisión",
  cita: {
    texto:
      "La construcción es la lengua materna del arquitecto/ingeniero; un arquitecto/ingeniero es un poeta que piensa y habla en el idioma de la construcción.",
    autor: "Auguste Perret",
  },
  acerca: [
    "Somos un equipo multidisciplinario de profesionales de la Ingeniería, la Arquitectura y la Construcción. Nuestro trabajo es un compromiso y una oportunidad para mostrar altos estándares de calidad, objetividad, innovación y tendencia.",
    "Nos distingue una ética seria y responsable en el desarrollo de proyectos residenciales, comerciales, educativos y más, y garantizamos la calidad de los trabajos y el cumplimiento de los plazos acordados.",
  ],
  valores: ["Calidad", "Objetividad", "Innovación", "Ética profesional", "Cumplimiento de plazos"],
  // Cifras verificables con el brochure (servicios ejecutados y clientes listados)
  cifras: [
    { valor: 13, sufijo: "", etiqueta: "Servicios ejecutados" },
    { valor: 5, sufijo: "", etiqueta: "Clientes institucionales" },
    { valor: 3, sufijo: "", etiqueta: "Líneas de servicio" },
  ],
  clientes: [
    { nombre: "Innova Schools", logo: "/imagenes/marca/innova.png" },
    { nombre: "Imagina School", logo: "/imagenes/marca/imaginaschool.png" },
  ],
  // Clientes del brochure, en texto (sin logos)
  clientesTexto: [
    "Colegios Peruanos S.A.",
    "Municipalidad Provincial de Tarata",
    "Wayra Inmobiliaria SAC",
    "Consorcio Legionario",
    "Varcoc Ingenieros SAC",
  ],
} as const;

export const waLink = (mensaje?: string) =>
  `https://wa.me/${SITE.whatsapp}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ""}`;
