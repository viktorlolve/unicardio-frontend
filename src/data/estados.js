export const ESTADOS_CITA = {
  disponible: {
    etiqueta: 'Disponible',
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20',
    punto: 'bg-cat-imagen',
  },
  apartada: {
    etiqueta: 'Apartada',
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20',
    punto: 'bg-cat-laboratorio',
  },
  confirmada: {
    etiqueta: 'Confirmada',
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20',
    punto: 'bg-cat-imagen',
  },
  recordatorio_enviado: {
    etiqueta: 'Recordatorio enviado',
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20',
    punto: 'bg-cat-imagen',
  },
  cancelada: {
    etiqueta: 'Cancelada',
    clase: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/20',
    punto: 'bg-cat-otro',
  },
  no_asistio: {
    etiqueta: 'No asistió',
    clase: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/20',
    punto: 'bg-cat-otro',
  },
  completada: {
    etiqueta: 'Completada',
    clase: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/20',
    punto: 'bg-cat-consulta',
  },
};

export const ESTADOS_TRATAMIENTO = {
  activo: {
    etiqueta: 'Activo',
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20',
    punto: 'bg-cat-imagen',
  },
  finalizado: {
    etiqueta: 'Finalizado',
    clase: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/20',
    punto: 'bg-cat-otro',
  },
  suspendido: {
    etiqueta: 'Suspendido',
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20',
    punto: 'bg-cat-laboratorio',
  },
};

export const ESTADOS_EXAMEN = {
  pendiente: {
    etiqueta: 'Pendiente',
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20',
    punto: 'bg-cat-laboratorio',
  },
  cargado: {
    etiqueta: 'Resultados cargados',
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20',
    punto: 'bg-cat-imagen',
  },
};

export const TIPOS_DOCUMENTO = {
  receta: {
    etiqueta: 'Receta',
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20',
    punto: 'bg-cat-imagen',
  },
  orden_medica: {
    etiqueta: 'Orden médica',
    clase: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/20',
    punto: 'bg-cat-consulta',
  },
  referencia: {
    etiqueta: 'Referencia',
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20',
    punto: 'bg-cat-laboratorio',
  },
  otro: {
    etiqueta: 'Otro',
    clase: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/20',
    punto: 'bg-cat-otro',
  },
};

export const ROLES = {
  medico: {
    etiqueta: 'Médico',
    clase: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/20',
    punto: 'bg-cat-consulta',
  },
  staff: {
    etiqueta: 'Staff',
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20',
    punto: 'bg-cat-laboratorio',
  },
  paciente: {
    etiqueta: 'Paciente',
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20',
    punto: 'bg-cat-imagen',
  },
};

export const CATEGORIAS_ESTUDIO = {
  laboratorio: {
    etiqueta: 'Laboratorio',
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20',
    borde: 'border-l-cat-laboratorio',
    punto: 'bg-cat-laboratorio',
  },
  imagen: {
    etiqueta: 'Imagen',
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20',
    borde: 'border-l-cat-imagen',
    punto: 'bg-cat-imagen',
  },
  consulta: {
    etiqueta: 'Consulta',
    clase: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/20',
    borde: 'border-l-cat-consulta',
    punto: 'bg-cat-consulta',
  },
  biometria: {
    etiqueta: 'Biometría',
    clase: 'bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/20',
    borde: 'border-l-cat-biometria',
    punto: 'bg-cat-biometria',
  },
  otro: {
    etiqueta: 'Otro',
    clase: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/20',
    borde: 'border-l-cat-otro',
    punto: 'bg-cat-otro',
  },
};

const FALLBACK = {
  etiqueta: 'Desconocido',
  clase: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/20',
  punto: 'bg-cat-otro',
};

const configurar = (mapa) => (valor) => ({
  ...FALLBACK,
  etiqueta: valor || FALLBACK.etiqueta,
  ...(mapa[valor] ?? {}),
});

export const configEstadoCita = configurar(ESTADOS_CITA);
export const configEstadoTratamiento = configurar(ESTADOS_TRATAMIENTO);
export const configEstadoExamen = configurar(ESTADOS_EXAMEN);
export const configTipoDocumento = configurar(TIPOS_DOCUMENTO);
export const configRol = configurar(ROLES);
export const configCategoriaEstudio = (categoria) => ({
  ...CATEGORIAS_ESTUDIO.otro,
  etiqueta: categoria || CATEGORIAS_ESTUDIO.otro.etiqueta,
  ...(CATEGORIAS_ESTUDIO[categoria] ?? {}),
});
