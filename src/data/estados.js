export const ESTADOS_CITA = {
  disponible: {
    etiqueta: 'Disponible',
    clase: 'bg-sky-50 text-sky-700 ring-sky-200',
    punto: 'bg-sky-500',
  },
  apartada: {
    etiqueta: 'Apartada',
    clase: 'bg-amber-50 text-amber-800 ring-amber-200',
    punto: 'bg-amber-500',
  },
  confirmada: {
    etiqueta: 'Confirmada',
    clase: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    punto: 'bg-emerald-500',
  },
  recordatorio_enviado: {
    etiqueta: 'Recordatorio enviado',
    clase: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    punto: 'bg-indigo-500',
  },
  cancelada: {
    etiqueta: 'Cancelada',
    clase: 'bg-slate-100 text-slate-600 ring-slate-200',
    punto: 'bg-slate-400',
  },
  no_asistio: {
    etiqueta: 'No asistió',
    clase: 'bg-red-50 text-red-700 ring-red-200',
    punto: 'bg-red-500',
  },
  completada: {
    etiqueta: 'Completada',
    clase: 'bg-teal-50 text-teal-700 ring-teal-200',
    punto: 'bg-teal-500',
  },
};

export const ESTADOS_TRATAMIENTO = {
  activo: {
    etiqueta: 'Activo',
    clase: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    punto: 'bg-emerald-500',
  },
  finalizado: {
    etiqueta: 'Finalizado',
    clase: 'bg-slate-100 text-slate-600 ring-slate-200',
    punto: 'bg-slate-400',
  },
  suspendido: {
    etiqueta: 'Suspendido',
    clase: 'bg-amber-50 text-amber-800 ring-amber-200',
    punto: 'bg-amber-500',
  },
};

export const ESTADOS_EXAMEN = {
  pendiente: {
    etiqueta: 'Pendiente',
    clase: 'bg-amber-50 text-amber-800 ring-amber-200',
    punto: 'bg-amber-500',
  },
  cargado: {
    etiqueta: 'Resultados cargados',
    clase: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    punto: 'bg-emerald-500',
  },
};

export const TIPOS_DOCUMENTO = {
  receta: {
    etiqueta: 'Receta',
    clase: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    punto: 'bg-emerald-500',
  },
  orden_medica: {
    etiqueta: 'Orden médica',
    clase: 'bg-coral-50 text-coral-600 ring-coral-200',
    punto: 'bg-coral-500',
  },
  referencia: {
    etiqueta: 'Referencia',
    clase: 'bg-sky-50 text-sky-700 ring-sky-200',
    punto: 'bg-sky-500',
  },
  otro: {
    etiqueta: 'Otro',
    clase: 'bg-slate-100 text-slate-600 ring-slate-200',
    punto: 'bg-slate-400',
  },
};

export const ROLES = {
  medico: {
    etiqueta: 'Médico',
    clase: 'bg-brand-50 text-brand-800 ring-brand-200',
    punto: 'bg-brand-500',
  },
  staff: {
    etiqueta: 'Staff',
    clase: 'bg-violet-50 text-violet-700 ring-violet-200',
    punto: 'bg-violet-500',
  },
  paciente: {
    etiqueta: 'Paciente',
    clase: 'bg-coral-50 text-coral-600 ring-coral-200',
    punto: 'bg-coral-500',
  },
};

const FALLBACK = {
  etiqueta: 'Desconocido',
  clase: 'bg-slate-100 text-slate-600 ring-slate-200',
  punto: 'bg-slate-400',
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
