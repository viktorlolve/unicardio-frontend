/**
 * Definición de campos y rangos de composición corporal.
 * Debe mantenerse alineada con `backend/src/utils/composicionCorporal.js`.
 */

export const GRUPOS_COMPOSICION = [
  { clave: 'antropometria', titulo: 'Antropometría' },
  { clave: 'grasa', titulo: 'Compartimento graso' },
  { clave: 'musculo', titulo: 'Masa magra y muscular' },
  { clave: 'hidratacion', titulo: 'Hidratación y metabolismo' },
  { clave: 'clinica', titulo: 'Valoración clínica' },
];

export const CAMPOS_COMPOSICION = [
  { clave: 'peso_kg', etiqueta: 'Peso', unidad: 'kg', grupo: 'antropometria', tipo: 'decimal', min: 1, max: 500, paso: 0.1 },
  { clave: 'imc', etiqueta: 'IMC', unidad: 'kg/m²', grupo: 'antropometria', tipo: 'decimal', min: 5, max: 150, paso: 0.1, refMin: 18.5, refMax: 24.9 },
  { clave: 'grasa_corporal_pct', etiqueta: 'Grasa corporal', unidad: '%', grupo: 'grasa', tipo: 'decimal', min: 0, max: 100, paso: 0.1 },
  { clave: 'grasa_visceral_indice', etiqueta: 'Grasa visceral', unidad: 'índice', grupo: 'grasa', tipo: 'decimal', min: 1, max: 50, paso: 0.1, refMin: 1, refMax: 9, ayuda: 'Escala 1–50 según el equipo; referencia 1–9.' },
  { clave: 'grasa_subcutanea_pct', etiqueta: 'Grasa subcutánea', unidad: '%', grupo: 'grasa', tipo: 'decimal', min: 0, max: 100, paso: 0.1 },
  { clave: 'masa_libre_grasa_kg', etiqueta: 'Masa libre de grasa', unidad: 'kg', grupo: 'musculo', tipo: 'decimal', min: 1, max: 500, paso: 0.1 },
  { clave: 'masa_muscular_kg', etiqueta: 'Masa muscular', unidad: 'kg', grupo: 'musculo', tipo: 'decimal', min: 1, max: 500, paso: 0.1 },
  { clave: 'masa_muscular_esqueletica_pct', etiqueta: 'Masa muscular esquelética', unidad: '%', grupo: 'musculo', tipo: 'decimal', min: 0, max: 100, paso: 0.1 },
  { clave: 'agua_corporal_total_pct', etiqueta: 'Agua corporal total', unidad: '%', grupo: 'hidratacion', tipo: 'decimal', min: 0, max: 100, paso: 0.1, refMin: 50, refMax: 65 },
  { clave: 'masa_osea_kg', etiqueta: 'Masa ósea', unidad: 'kg', grupo: 'hidratacion', tipo: 'decimal', min: 0.1, max: 100, paso: 0.1 },
  { clave: 'proteinas_pct', etiqueta: 'Proteínas', unidad: '%', grupo: 'hidratacion', tipo: 'decimal', min: 0, max: 100, paso: 0.1 },
  { clave: 'metabolismo_basal_kcal', etiqueta: 'Metabolismo basal (BMR)', unidad: 'kcal', grupo: 'hidratacion', tipo: 'decimal', min: 200, max: 20000, paso: 1 },
  { clave: 'edad_metabolica_anios', etiqueta: 'Edad metabólica', unidad: 'años', grupo: 'hidratacion', tipo: 'decimal', min: 1, max: 150, paso: 1 },
  { clave: 'complexion', etiqueta: 'Complexión física', unidad: '', grupo: 'clinica', tipo: 'texto', maxLength: 120, placeholder: 'Ej. Normal, atlética, robusta…' },
  { clave: 'frecuencia_cardiaca_reposo_lpm', etiqueta: 'Frecuencia cardíaca en reposo', unidad: 'lpm', grupo: 'clinica', tipo: 'entero', min: 20, max: 250, paso: 1 },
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
  { clave: 'masa_muscular_kg', titulo: 'Masa muscular', unidad: 'kg' },
];

export const SUGERENCIAS_COMPLEXION = [
  'Delgada',
  'Normal',
  'Atlética',
  'Robusta',
  'Sobrepeso',
  'Obesidad',
];

export const campoComposicion = (clave) =>
  CAMPOS_COMPOSICION.find((campo) => campo.clave === clave) ?? null;

export function formatearValorComposicion(campo, valor) {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (campo?.tipo === 'texto') return String(valor);
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return '—';
  const redondeado = Math.round(numero * 10) / 10;
  return Number.isInteger(redondeado)
    ? String(redondeado)
    : redondeado.toFixed(1).replace('.', ',');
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
  const delta = Math.round((a - b) * 10) / 10;
  if (delta === 0) return { delta: 0, texto: 'Sin cambios', direccion: 'igual' };
  const magnitud = Math.abs(delta);
  const magnitudTexto = Number.isInteger(magnitud)
    ? String(magnitud)
    : magnitud.toFixed(1).replace('.', ',');
  return {
    delta,
    texto: `${delta > 0 ? '+' : '−'}${magnitudTexto}${campo?.unidad ? ` ${campo.unidad}` : ''}`,
    direccion: delta > 0 ? 'sube' : 'baja',
  };
}
