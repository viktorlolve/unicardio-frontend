/**
 * Definición de campos, grupos y rangos de composición corporal.
 * Debe mantenerse alineada con `backend/src/utils/composicionCorporal.js`.
 *
 * - `min` / `max`: límites de plausibilidad para la captura.
 * - `refMin` / `refMax`: rango de referencia fijo (solo IMC, grasa visceral y
 *   agua corporal total). El resto se muestra como información de la escala.
 * - `decimales`: precisión de presentación (por omisión 1).
 * - `familia` / `segmento`: en campos segmentarios, claves para leer
 *   `evaluaciones_escala.segmentos`.
 * - `bloque`: texto largo que se muestra como párrafo, no como fila.
 */

export const GRUPOS_COMPOSICION = [
  { clave: 'generales', titulo: 'Datos generales' },
  { clave: 'antropometria', titulo: 'Antropometría' },
  { clave: 'grasa', titulo: 'Compartimento graso' },
  { clave: 'musculo', titulo: 'Masa muscular y hueso' },
  { clave: 'hidratacion', titulo: 'Hidratación y metabolismo' },
  { clave: 'control_peso', titulo: 'Control de peso' },
  { clave: 'clinica', titulo: 'Valoración clínica' },
  {
    clave: 'equilibrio',
    titulo: 'Equilibrio muscular (masa magra blanda)',
    avanzado: true,
  },
  {
    clave: 'segmentario',
    titulo: 'Análisis segmentario de masa magra',
    avanzado: true,
  },
  {
    clave: 'proporcion_muscular',
    titulo: 'Proporción de masa muscular',
    avanzado: true,
  },
  { clave: 'grasa_segmentaria', titulo: 'Grasa segmentaria', avanzado: true },
];

export const SEGMENTOS_COMPOSICION = [
  { clave: 'brazo_izquierdo', etiqueta: 'Brazo izquierdo' },
  { clave: 'brazo_derecho', etiqueta: 'Brazo derecho' },
  { clave: 'tronco', etiqueta: 'Tronco' },
  { clave: 'pierna_izquierda', etiqueta: 'Pierna izquierda' },
  { clave: 'pierna_derecha', etiqueta: 'Pierna derecha' },
];

export const SUGERENCIAS_COMPLEXION = [
  'Delgada',
  'Normal',
  'Atlética',
  'Robusta',
  'Sobrepeso',
  'Obesidad',
];

const SUGERENCIAS_GENERO = ['Hombre', 'Mujer', 'Otro'];

const equilibrioMuscular = SEGMENTOS_COMPOSICION.flatMap((segmento) => [
  {
    clave: `${segmento.clave}_masa_magra_blanda_kg`,
    etiqueta: `${segmento.etiqueta} (kg)`,
    unidad: 'kg',
    grupo: 'equilibrio',
    tipo: 'decimal',
    min: 0,
    max: 500,
    paso: 0.01,
    decimales: 2,
    familia: 'equilibrio',
    segmento: segmento.clave,
  },
  {
    clave: `${segmento.clave}_masa_magra_blanda_pct`,
    etiqueta: `${segmento.etiqueta} (%)`,
    unidad: '%',
    grupo: 'equilibrio',
    tipo: 'decimal',
    min: 0,
    max: 300,
    paso: 0.1,
    familia: 'equilibrio',
    segmento: segmento.clave,
  },
]);

const analisisSegmentario = SEGMENTOS_COMPOSICION.flatMap((segmento) => [
  {
    clave: `${segmento.clave}_masa_magra_kg`,
    etiqueta: `${segmento.etiqueta} (kg)`,
    unidad: 'kg',
    grupo: 'segmentario',
    tipo: 'decimal',
    min: 0,
    max: 500,
    paso: 0.01,
    decimales: 2,
    familia: 'analisis',
    segmento: segmento.clave,
  },
  {
    clave: `${segmento.clave}_masa_magra_pct`,
    etiqueta: `${segmento.etiqueta} (%)`,
    unidad: '%',
    grupo: 'segmentario',
    tipo: 'decimal',
    min: 0,
    max: 500,
    paso: 0.1,
    familia: 'analisis',
    segmento: segmento.clave,
  },
]);

const proporcionMuscular = SEGMENTOS_COMPOSICION.map((segmento) => ({
  clave: `${segmento.clave}_proporcion_muscular_pct`,
  etiqueta: segmento.etiqueta,
  unidad: '%',
  grupo: 'proporcion_muscular',
  tipo: 'decimal',
  min: 0,
  max: 100,
  paso: 0.1,
  familia: 'proporcion_muscular',
  segmento: segmento.clave,
}));

const grasaSegmentaria = SEGMENTOS_COMPOSICION.map((segmento) => ({
  clave: `${segmento.clave}_grasa_segmentaria_pct`,
  etiqueta: segmento.etiqueta,
  unidad: '%',
  grupo: 'grasa_segmentaria',
  tipo: 'decimal',
  min: 0,
  max: 100,
  paso: 0.1,
  familia: 'grasa',
  segmento: segmento.clave,
}));

export const CAMPOS_COMPOSICION = [
  // ── Datos generales ────────────────────────────────────────────────────
  {
    clave: 'edad_anios',
    etiqueta: 'Edad',
    unidad: 'años',
    grupo: 'generales',
    tipo: 'entero',
    min: 0,
    max: 120,
    paso: 1,
  },
  {
    clave: 'genero',
    etiqueta: 'Género',
    unidad: '',
    grupo: 'generales',
    tipo: 'texto',
    maxLength: 30,
    sugerencias: SUGERENCIAS_GENERO,
    placeholder: 'Hombre, Mujer u Otro',
  },
  {
    clave: 'altura_cm',
    etiqueta: 'Altura',
    unidad: 'cm',
    grupo: 'generales',
    tipo: 'decimal',
    min: 50,
    max: 250,
    paso: 0.1,
  },
  {
    clave: 'puntuacion_condicion_fisica',
    etiqueta: 'Puntuación condición física',
    unidad: '/100',
    grupo: 'generales',
    tipo: 'decimal',
    min: 0,
    max: 100,
    paso: 0.1,
  },

  // ── Antropometría ──────────────────────────────────────────────────────
  {
    clave: 'peso_kg',
    etiqueta: 'Peso',
    unidad: 'kg',
    grupo: 'antropometria',
    tipo: 'decimal',
    min: 1,
    max: 500,
    paso: 0.1,
    decimales: 2,
  },
  {
    clave: 'imc',
    etiqueta: 'IMC',
    unidad: 'kg/m²',
    grupo: 'antropometria',
    tipo: 'decimal',
    min: 5,
    max: 150,
    paso: 0.1,
    refMin: 18.5,
    refMax: 24.9,
  },

  // ── Compartimento graso ────────────────────────────────────────────────
  {
    clave: 'grasa_corporal_pct',
    etiqueta: 'Grasa corporal',
    unidad: '%',
    grupo: 'grasa',
    tipo: 'decimal',
    min: 0,
    max: 100,
    paso: 0.1,
  },
  {
    clave: 'masa_grasa_kg',
    etiqueta: 'Masa grasa corporal',
    unidad: 'kg',
    grupo: 'grasa',
    tipo: 'decimal',
    min: 0,
    max: 500,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'grasa_visceral_indice',
    etiqueta: 'Grasa visceral',
    unidad: 'índice',
    grupo: 'grasa',
    tipo: 'decimal',
    min: 1,
    max: 50,
    paso: 0.1,
    refMin: 1,
    refMax: 9,
    ayuda: 'Escala 1–50 según el equipo; referencia 1–9.',
  },
  {
    clave: 'grasa_subcutanea_pct',
    etiqueta: 'Grasa subcutánea',
    unidad: '%',
    grupo: 'grasa',
    tipo: 'decimal',
    min: 0,
    max: 100,
    paso: 0.1,
    ayuda: 'Índice de grasa subcutánea informado por el equipo.',
  },
  {
    clave: 'masa_grasa_subcutanea_kg',
    etiqueta: 'Masa de grasa subcutánea',
    unidad: 'kg',
    grupo: 'grasa',
    tipo: 'decimal',
    min: 0,
    max: 500,
    paso: 0.01,
    decimales: 2,
  },

  // ── Masa muscular y hueso ──────────────────────────────────────────────
  {
    clave: 'masa_libre_grasa_kg',
    etiqueta: 'Masa libre de grasa',
    unidad: 'kg',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 1,
    max: 500,
    paso: 0.1,
    decimales: 2,
  },
  {
    clave: 'masa_magra_blanda_kg',
    etiqueta: 'Masa magra blanda',
    unidad: 'kg',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 0,
    max: 500,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'masa_muscular_kg',
    etiqueta: 'Masa muscular',
    unidad: 'kg',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 1,
    max: 500,
    paso: 0.1,
    decimales: 2,
  },
  {
    clave: 'masa_muscular_esqueletica_kg',
    etiqueta: 'Músculo esquelético',
    unidad: 'kg',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 0,
    max: 500,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'masa_muscular_esqueletica_pct',
    etiqueta: 'Proporción de músculo esquelético',
    unidad: '%',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 0,
    max: 100,
    paso: 0.1,
  },
  {
    clave: 'indice_masa_muscular_pct',
    etiqueta: 'Índice de masa muscular',
    unidad: '%',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 0,
    max: 200,
    paso: 0.1,
  },
  {
    clave: 'smi',
    etiqueta: 'SMI',
    unidad: 'kg/m²',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 0,
    max: 50,
    paso: 0.1,
    ayuda: 'Índice de músculo esquelético (Skeletal Muscle Index).',
  },
  {
    clave: 'masa_osea_kg',
    etiqueta: 'Masa ósea',
    unidad: 'kg',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 0.1,
    max: 100,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'proporcion_hueso_pct',
    etiqueta: 'Proporción de hueso',
    unidad: '%',
    grupo: 'musculo',
    tipo: 'decimal',
    min: 0,
    max: 100,
    paso: 0.1,
  },

  // ── Hidratación y metabolismo ──────────────────────────────────────────
  {
    clave: 'agua_corporal_total_pct',
    etiqueta: 'Agua corporal total',
    unidad: '%',
    grupo: 'hidratacion',
    tipo: 'decimal',
    min: 0,
    max: 100,
    paso: 0.1,
    refMin: 50,
    refMax: 65,
  },
  {
    clave: 'agua_corporal_l',
    etiqueta: 'Agua corporal',
    unidad: 'L',
    grupo: 'hidratacion',
    tipo: 'decimal',
    min: 0,
    max: 200,
    paso: 0.1,
  },
  {
    clave: 'proteinas_pct',
    etiqueta: 'Proteínas',
    unidad: '%',
    grupo: 'hidratacion',
    tipo: 'decimal',
    min: 0,
    max: 100,
    paso: 0.1,
  },
  {
    clave: 'proteina_kg',
    etiqueta: 'Proteína',
    unidad: 'kg',
    grupo: 'hidratacion',
    tipo: 'decimal',
    min: 0,
    max: 200,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'metabolismo_basal_kcal',
    etiqueta: 'Metabolismo basal (BMR)',
    unidad: 'kcal',
    grupo: 'hidratacion',
    tipo: 'decimal',
    min: 200,
    max: 20000,
    paso: 1,
  },
  {
    clave: 'edad_metabolica_anios',
    etiqueta: 'Edad metabólica',
    unidad: 'años',
    grupo: 'hidratacion',
    tipo: 'decimal',
    min: 1,
    max: 150,
    paso: 1,
  },

  // ── Control de peso ────────────────────────────────────────────────────
  {
    clave: 'peso_deseado_kg',
    etiqueta: 'Peso deseado',
    unidad: 'kg',
    grupo: 'control_peso',
    tipo: 'decimal',
    min: 0,
    max: 500,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'control_peso_kg',
    etiqueta: 'Control de peso',
    unidad: 'kg',
    grupo: 'control_peso',
    tipo: 'decimal',
    min: -500,
    max: 500,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'control_grasa_kg',
    etiqueta: 'Control de grasa',
    unidad: 'kg',
    grupo: 'control_peso',
    tipo: 'decimal',
    min: -500,
    max: 500,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'control_muscular_kg',
    etiqueta: 'Control muscular',
    unidad: 'kg',
    grupo: 'control_peso',
    tipo: 'decimal',
    min: -500,
    max: 500,
    paso: 0.01,
    decimales: 2,
  },

  // ── Valoración clínica ─────────────────────────────────────────────────
  {
    clave: 'complexion',
    etiqueta: 'Complexión física',
    unidad: '',
    grupo: 'clinica',
    tipo: 'texto',
    maxLength: 120,
    sugerencias: SUGERENCIAS_COMPLEXION,
    placeholder: 'Ej. Normal, atlética, robusta…',
  },
  {
    clave: 'frecuencia_cardiaca_reposo_lpm',
    etiqueta: 'Frecuencia cardíaca en reposo',
    unidad: 'lpm',
    grupo: 'clinica',
    tipo: 'entero',
    min: 20,
    max: 250,
    paso: 1,
  },
  {
    clave: 'relacion_cintura_cadera',
    etiqueta: 'Relación cintura-cadera',
    unidad: '',
    grupo: 'clinica',
    tipo: 'decimal',
    min: 0,
    max: 5,
    paso: 0.01,
    decimales: 2,
  },
  {
    clave: 'clasificacion_corporal',
    etiqueta: 'Clasificación corporal',
    unidad: '',
    grupo: 'clinica',
    tipo: 'texto',
    maxLength: 200,
    placeholder: 'Formas del cuerpo: clasificación informada por la escala',
  },
  {
    clave: 'recomendaciones',
    etiqueta: 'Recomendaciones de la escala',
    unidad: '',
    grupo: 'clinica',
    tipo: 'texto',
    maxLength: 4000,
    multilinea: true,
    bloque: true,
    placeholder: 'Recomendaciones textuales que imprime el informe de la báscula…',
  },

  // ── Equilibrio muscular (masa magra blanda segmentaria) ────────────────
  {
    clave: 'equilibrio_superior',
    etiqueta: 'Equilibrio superior',
    unidad: '',
    grupo: 'equilibrio',
    tipo: 'texto',
    maxLength: 120,
    placeholder: 'Ej. Equilibrado, ligeramente desequilibrado…',
  },
  {
    clave: 'equilibrio_inferior',
    etiqueta: 'Equilibrio inferior',
    unidad: '',
    grupo: 'equilibrio',
    tipo: 'texto',
    maxLength: 120,
    placeholder: 'Ej. Equilibrado, ligeramente desequilibrado…',
  },
  {
    clave: 'equilibrio_superior_inferior',
    etiqueta: 'Equilibrio superior-inferior',
    unidad: '',
    grupo: 'equilibrio',
    tipo: 'texto',
    maxLength: 120,
    placeholder: 'Ej. Equilibrado, ligeramente desequilibrado…',
  },
  ...equilibrioMuscular,

  // ── Análisis segmentario de masa magra ─────────────────────────────────
  ...analisisSegmentario,

  // ── Proporción de masa muscular ────────────────────────────────────────
  ...proporcionMuscular,

  // ── Grasa segmentaria ──────────────────────────────────────────────────
  ...grasaSegmentaria,
];

export const CLAVES_COMPOSICION = CAMPOS_COMPOSICION.map((campo) => campo.clave);

/** Claves que se muestran como tarjetas destacadas. */
export const CLAVES_DESTACADAS = [
  'peso_kg',
  'imc',
  'grasa_corporal_pct',
  'edad_metabolica_anios',
];

/** Series para los gráficos de tendencia. */
export const TENDENCIAS_COMPOSICION = [
  { clave: 'peso_kg', titulo: 'Peso', unidad: 'kg' },
  { clave: 'imc', titulo: 'IMC', unidad: 'kg/m²' },
  { clave: 'grasa_corporal_pct', titulo: '% grasa corporal', unidad: '%' },
  { clave: 'masa_grasa_kg', titulo: 'Masa grasa corporal', unidad: 'kg' },
  { clave: 'masa_muscular_kg', titulo: 'Masa muscular', unidad: 'kg' },
  { clave: 'masa_muscular_esqueletica_kg', titulo: 'Músculo esquelético', unidad: 'kg' },
  { clave: 'agua_corporal_total_pct', titulo: 'Agua corporal total', unidad: '%' },
  { clave: 'metabolismo_basal_kcal', titulo: 'Metabolismo basal', unidad: 'kcal' },
];

export const campoComposicion = (clave) =>
  CAMPOS_COMPOSICION.find((campo) => campo.clave === clave) ?? null;

function formatearNumero(numero, decimales = 1) {
  if (!Number.isFinite(numero)) return '—';
  const precision = Number.isInteger(decimales) && decimales > 0 ? decimales : 1;
  const factor = 10 ** precision;
  const redondeado = Math.round(numero * factor) / factor;
  return redondeado
    .toFixed(precision)
    .replace(/\.?0+$/, '')
    .replace('.', ',');
}

export function formatearValorComposicion(campo, valor) {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (campo?.tipo === 'texto') return String(valor);
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return '—';
  return formatearNumero(numero, campo?.decimales ?? 1);
}

export function rangoTextoComposicion(campo) {
  const min = campo?.refMin;
  const max = campo?.refMax;
  if (min !== null && min !== undefined && max !== null && max !== undefined) {
    return `${formatearValorComposicion(campo, min)} – ${formatearValorComposicion(campo, max)}`;
  }
  if (min !== null && min !== undefined) return `≥ ${formatearValorComposicion(campo, min)}`;
  if (max !== null && max !== undefined) return `≤ ${formatearValorComposicion(campo, max)}`;
  return '—';
}

export function campoFueraDeRango(campo, valor) {
  if (!campo || campo.tipo === 'texto') return false;
  if (valor === null || valor === undefined || valor === '') return false;
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return false;
  if (campo.refMin !== null && campo.refMin !== undefined && numero < campo.refMin) return true;
  if (campo.refMax !== null && campo.refMax !== undefined && numero > campo.refMax) return true;
  return false;
}

/** Diferencia legible respecto a una medición anterior. */
export function diferenciaComposicion(campo, actual, anterior) {
  if (
    actual === null ||
    actual === undefined ||
    actual === '' ||
    anterior === null ||
    anterior === undefined ||
    anterior === ''
  ) {
    return null;
  }
  if (campo?.tipo === 'texto') return null;
  const a = Number(actual);
  const b = Number(anterior);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const decimales = campo?.decimales ?? 1;
  const factor = 10 ** decimales;
  const delta = Math.round((a - b) * factor) / factor;
  if (delta === 0) return { delta: 0, texto: 'Sin cambios', direccion: 'igual' };
  const magnitudTexto = formatearNumero(Math.abs(delta), decimales);
  return {
    delta,
    texto: `${delta > 0 ? '+' : '−'}${magnitudTexto}${campo?.unidad ? ` ${campo.unidad}` : ''}`,
    direccion: delta > 0 ? 'sube' : 'baja',
  };
}

/** Texto legible del rango que informa la escala, p. ej. "9,16 – 11,19". */
export function textoRangoEscala(rango) {
  if (!rango || typeof rango !== 'object') return '';
  const min = rango.min;
  const max = rango.max;
  if (
    min !== null &&
    min !== undefined &&
    Number.isFinite(Number(min)) &&
    max !== null &&
    max !== undefined &&
    Number.isFinite(Number(max))
  ) {
    return `${formatearNumero(Number(min), 2)} – ${formatearNumero(Number(max), 2)}`;
  }
  if (rango.texto) return String(rango.texto).replace(/~/g, ' – ');
  return '';
}

/**
 * Evaluación cualitativa y rango personalizado que informa la escala para un
 * campo (`evaluaciones_escala`). Devuelve null si no hay datos del equipo.
 */
export function evaluacionEscalaComposicion(medicion, campo) {
  const datos = medicion?.evaluaciones_escala;
  if (!datos || typeof datos !== 'object' || !campo) return null;
  const rango = datos.rangos?.[campo.clave] ?? null;
  const estado =
    campo.familia && campo.segmento
      ? (datos.segmentos?.[campo.familia]?.[campo.segmento] ?? null)
      : (datos.estados?.[campo.clave] ?? null);
  if (!rango && !estado) return null;
  return { rango, estado };
}

/** Texto único con la información de la escala: "rango · estado" o "estado". */
export function referenciaEscalaComposicion(medicion, campo) {
  const evaluacion = evaluacionEscalaComposicion(medicion, campo);
  if (!evaluacion) return '';
  const partes = [];
  const rango = textoRangoEscala(evaluacion.rango);
  if (rango) partes.push(rango);
  if (evaluacion.estado) partes.push(String(evaluacion.estado));
  return partes.join(' · ');
}

/** Indica si una medición tiene algún valor en un grupo. */
export function grupoTieneDatosComposicion(medicion, grupoClave) {
  if (!medicion) return false;
  return CAMPOS_COMPOSICION.some((campo) => {
    if (campo.grupo !== grupoClave) return false;
    const valor = medicion[campo.clave];
    return valor !== null && valor !== undefined && String(valor).trim() !== '';
  });
}
