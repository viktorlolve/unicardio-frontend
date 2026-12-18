export const TZ = 'America/Caracas';

const formateador = (opciones, zona = TZ) =>
  new Intl.DateTimeFormat('es-VE', { timeZone: zona, ...opciones });

/** Extrae la parte YYYY-MM-DD de una fecha ISO o de una fecha sin hora. */
function soloDia(valor) {
  if (valor === null || valor === undefined) return null;
  if (valor instanceof Date) {
    return Number.isNaN(valor.getTime()) ? null : valor.toISOString().slice(0, 10);
  }
  const texto = String(valor).trim();
  const coincidencia = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!coincidencia) return null;
  const [, anio, mes, dia] = coincidencia;
  const fecha = new Date(`${anio}-${mes}-${dia}T12:00:00Z`);
  return Number.isNaN(fecha.getTime()) ? null : `${anio}-${mes}-${dia}`;
}

/** Devuelve un Date válido o null para evitar RangeError en Intl.DateTimeFormat. */
function fechaDesde(valor) {
  if (valor instanceof Date) {
    return Number.isNaN(valor.getTime()) ? null : valor;
  }
  if (valor === null || valor === undefined || valor === '') return null;
  const texto = String(valor).trim();
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(texto)
    ? new Date(`${texto}T12:00:00Z`)
    : new Date(texto);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function formatear(valor, opciones, zona = TZ) {
  const fecha = fechaDesde(valor);
  return fecha ? formateador(opciones, zona).format(fecha) : '—';
}

export function capitalizar(texto = '') {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function fechaLarga(valor = new Date()) {
  return capitalizar(
    formatear(valor, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  );
}

export function fechaMedia(valor = new Date()) {
  return formatear(valor, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fechaCorta(valor = new Date()) {
  const fecha = fechaDesde(valor);
  if (!fecha) return '—';
  const partes = new Intl.DateTimeFormat('es-VE', {
    timeZone: TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(fecha);
  const dia = partes.find((p) => p.type === 'day')?.value;
  const mes = partes.find((p) => p.type === 'month')?.value;
  const anio = partes.find((p) => p.type === 'year')?.value;
  return `${dia}/${mes}/${anio}`;
}

export function hora(valor) {
  if (!valor) return '—';
  return formatear(valor, { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function fechaHora(valor) {
  if (!valor) return '—';
  return formatear(valor, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function diaSemanaCorto(valor) {
  return formatear(valor, { weekday: 'short' });
}

export function fechaCalendario(ymd) {
  const dia = soloDia(ymd);
  if (!dia) return '—';
  return formatear(
    `${dia}T12:00:00Z`,
    { day: 'numeric', month: 'long', year: 'numeric' },
    'UTC'
  );
}

export function fechaInput(valor = new Date()) {
  const dia = soloDia(valor);
  if (dia && !String(valor).includes('T')) return dia;
  const fecha = fechaDesde(valor);
  if (!fecha) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(fecha);
}

export function hoyISO() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function sumarDiasISO(ymd, dias) {
  const dia = soloDia(ymd);
  if (!dia) return ymd;
  const fecha = new Date(`${dia}T12:00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

export function diaNumeroYMD(ymd) {
  const dia = soloDia(ymd);
  if (!dia) return '—';
  return formatear(`${dia}T12:00:00Z`, { day: '2-digit' }, 'UTC');
}

export function mesCortoYMD(ymd) {
  const dia = soloDia(ymd);
  if (!dia) return '—';
  return capitalizar(
    formatear(`${dia}T12:00:00Z`, { month: 'short' }, 'UTC').replace('.', '')
  );
}

export function diaSemanaYMD(ymd) {
  const dia = soloDia(ymd);
  if (!dia) return '—';
  return capitalizar(
    formatear(`${dia}T12:00:00Z`, { weekday: 'short' }, 'UTC').replace('.', '')
  );
}

export function edad(fechaNacimiento) {
  const dia = soloDia(fechaNacimiento);
  if (!dia) return null;
  const nacimiento = new Date(`${dia}T12:00:00Z`);
  if (Number.isNaN(nacimiento.getTime())) return null;
  const hoy = new Date();
  let anios = hoy.getUTCFullYear() - nacimiento.getUTCFullYear();
  const mes = hoy.getUTCMonth() - nacimiento.getUTCMonth();
  if (mes < 0 || (mes === 0 && hoy.getUTCDate() < nacimiento.getUTCDate())) anios -= 1;
  return anios;
}

const TITULOS = new Set(['dr.', 'dra.', 'lic.', 'sr.', 'sra.', 'srta.']);

export function iniciales(nombre = '') {
  const partes = nombre.trim().split(/\s+/).filter((parte) => !TITULOS.has(parte.toLowerCase()));
  return `${partes[0]?.[0] ?? ''}${partes[1]?.[0] ?? ''}`.toUpperCase() || 'U';
}

export function nombreCorto(nombre = '') {
  const partes = nombre.trim().split(/\s+/);
  if (!partes.length) return '';
  if (TITULOS.has(partes[0].toLowerCase())) {
    return `${partes[0]} ${partes[partes.length - 1]}`;
  }
  return partes[0];
}

export function saludo() {
  const horaActual = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ,
      hour: '2-digit',
      hour12: false,
    }).format(new Date())
  );
  if (horaActual < 12) return 'Buenos días';
  if (horaActual < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function rangoReferencia(min, max, unidad = '') {
  const sufijo = unidad ? ` ${unidad}` : '';
  if (min !== null && min !== undefined && max !== null && max !== undefined) {
    return `${min} – ${max}${sufijo}`;
  }
  if (min !== null && min !== undefined) return `≥ ${min}${sufijo}`;
  if (max !== null && max !== undefined) return `≤ ${max}${sufijo}`;
  return '—';
}

export function truncar(texto = '', maximo = 80) {
  return texto.length > maximo ? `${texto.slice(0, maximo).trim()}…` : texto;
}
