// Servicios del brochure, agrupados en sus 3 líneas. Los `id` se usan en el formulario y el panel.

export type ServicioItem = { id: string; label: string };
export type ServicioGrupo = {
  id: "arquitectura" | "ingenieria" | "construccion";
  titulo: string;
  resumen: string;
  icono: "pencil-ruler" | "hard-hat" | "hammer";
  items: ServicioItem[];
};

export const GRUPOS: ServicioGrupo[] = [
  {
    id: "arquitectura",
    titulo: "Arquitectura",
    resumen: "Del concepto al proyecto: diseño que une estética, función y normativa.",
    icono: "pencil-ruler",
    items: [
      { id: "arq-residencial", label: "Proyectos residenciales" },
      { id: "arq-comercial", label: "Proyectos comerciales" },
      { id: "arq-educativo", label: "Proyectos educativos" },
      { id: "arq-habilitaciones", label: "Habilitaciones urbanas" },
      { id: "arq-remodelaciones", label: "Remodelaciones" },
      { id: "arq-interior", label: "Diseño interior" },
    ],
  },
  {
    id: "ingenieria",
    titulo: "Ingeniería",
    resumen: "Respaldo técnico para que tu obra sea segura, viable y bien presupuestada.",
    icono: "hard-hat",
    items: [
      { id: "ing-supervision", label: "Supervisión de obra" },
      { id: "ing-estructural", label: "Diseño estructural" },
      { id: "ing-suelos", label: "Estudio de suelo" },
      { id: "ing-presupuesto", label: "Presupuesto de obra" },
      { id: "ing-mantenimiento", label: "Mantenimiento de obra civil" },
      { id: "ing-ptar", label: "Mantenimiento PTAR" },
      { id: "ing-expediente", label: "Expediente técnico de servicios" },
    ],
  },
  {
    id: "construccion",
    titulo: "Construcción",
    resumen: "Ejecución en obra con control de calidad, seguridad y cumplimiento de plazos.",
    icono: "hammer",
    items: [
      { id: "con-demolicion", label: "Demolición" },
      { id: "con-obra-nueva", label: "Obra nueva" },
      { id: "con-drywall", label: "Sistema drywall" },
      { id: "con-estructuras", label: "Coberturas ligeras y estructuras metálicas" },
    ],
  },
];

export const TODOS_SERVICIOS: (ServicioItem & { grupo: ServicioGrupo["id"] })[] = GRUPOS.flatMap((g) =>
  g.items.map((i) => ({ ...i, grupo: g.id })),
);

export const servicioLabel = (id: string) => TODOS_SERVICIOS.find((s) => s.id === id)?.label ?? id;

export const PROCESO = [
  {
    titulo: "Envías tu solicitud",
    texto: "Completas el formulario en pocos minutos con los datos de tu proyecto.",
  },
  {
    titulo: "Revisión técnica",
    texto: "Un profesional revisa tu requerimiento y te contacta por el canal que elegiste.",
  },
  {
    titulo: "Cotización",
    texto: "Recibes una propuesta con alcance, monto y plazo estimado.",
  },
  {
    titulo: "Ejecución",
    texto: "Con tu aprobación iniciamos el diseño, la obra o la supervisión.",
  },
] as const;
