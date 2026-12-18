// Los 3 grupos y sus ítems son los del brochure ("Nuestros servicios").

export const AREAS = [
  {
    id: 'arquitectura',
    titulo: 'Arquitectura',
    resumen: 'Del concepto al plano: diseño pensado para cómo vas a vivir o trabajar.',
    icono: 'pencil-ruler',
    items: [
      { id: 'arq-residencial', nombre: 'Proyectos residenciales' },
      { id: 'arq-comercial', nombre: 'Proyectos comerciales' },
      { id: 'arq-educativo', nombre: 'Proyectos educativos' },
      { id: 'arq-habilitaciones', nombre: 'Habilitaciones urbanas' },
      { id: 'arq-remodelaciones', nombre: 'Remodelaciones' },
      { id: 'arq-interior', nombre: 'Diseño interior' },
    ],
  },
  {
    id: 'ingenieria',
    titulo: 'Ingeniería',
    resumen: 'Cálculo, estudios y control técnico para que tu obra sea segura y eficiente.',
    icono: 'ruler',
    items: [
      { id: 'ing-supervision', nombre: 'Supervisión de obra' },
      { id: 'ing-estructural', nombre: 'Diseño estructural' },
      { id: 'ing-suelos', nombre: 'Estudio de suelo' },
      { id: 'ing-presupuesto', nombre: 'Presupuesto de obra' },
      { id: 'ing-mant-civil', nombre: 'Mantenimiento de obra civil' },
      { id: 'ing-ptar', nombre: 'Mantenimiento PTAR' },
      { id: 'ing-expediente', nombre: 'Expediente técnico de servicios' },
    ],
  },
  {
    id: 'construccion',
    titulo: 'Construcción',
    resumen: 'Ejecución de obra con cuadrillas propias, seguridad y cumplimiento de plazos.',
    icono: 'hard-hat',
    items: [
      { id: 'con-demolicion', nombre: 'Demolición' },
      { id: 'con-obra-nueva', nombre: 'Obra nueva' },
      { id: 'con-drywall', nombre: 'Sistema drywall' },
      {
        id: 'con-coberturas',
        nombre: 'Coberturas ligeras y estructuras metálicas',
        detalle: 'Desmontaje, mantenimiento y construcción',
      },
    ],
  },
];

export const TODOS_LOS_SERVICIOS = AREAS.flatMap((a) =>
  a.items.map((i) => ({ ...i, area: a.titulo })),
);

export const nombreServicio = (id) =>
  TODOS_LOS_SERVICIOS.find((s) => s.id === id)?.nombre ?? id;
