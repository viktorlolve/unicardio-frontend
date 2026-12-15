export const TZ = 'America/Caracas';

const formateador = (opciones, zona = TZ) =>
  new Intl.DateTimeFormat('es-VE', { timeZone: zona, ...opciones });

export function capitalizar(texto = '') {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function fechaLarga(valor = new Date()) {
  return capitalizar(
    formateador({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
      new Date(valor)
    )
  );
}

export function fechaMedia(valor = new Date()) {
  return formateador({ day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(valor)
  );
}

export function fechaCorta(valor = new Date()) {
  return formateador({ day: '2-digit', month: '2-digit', year: 'numeric' }).format(
    new Date(valor)
  );
}

export function hora(valor) {
  if (!valor) return '—';
  return formateador({ hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(valor)
  );
}

export function fechaHora(valor) {
  if (!valor) return '—';
  return formateador({
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(valor));
}

export function diaSemanaCorto(valor) {
  return formateador({ weekday: 'short' }).format(new Date(valor));
}

export function fechaCalendario(ymd) {
  if (!ymd) return '—';
  return formateador(
    { day: 'numeric', month: 'long', year: 'numeric' },
    'UTC'
  ).format(new Date(`${ymd}T12:00:00Z`));
}

export function fechaInput(valor = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(valor));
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
  const fecha = new Date(`${ymd}T12:00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

export function diaNumeroYMD(ymd) {
  return formateador({ day: '2-digit' }, 'UTC').format(new Date(`${ymd}T12:00:00Z`));
}

export function mesCortoYMD(ymd) {
  return capitalizar(
    formateador({ month: 'short' }, 'UTC').format(new Date(`${ymd}T12:00:00Z`)).replace('.', '')
  );
}

export function diaSemanaYMD(ymd) {
  return capitalizar(
    formateador({ weekday: 'short' }, 'UTC').format(new Date(`${ymd}T12:00:00Z`)).replace('.', '')
  );
}

export function edad(fechaNacimiento) {
  if (!fechaNacimiento) return null;
  const nacimiento = new Date(`${fechaNacimiento}T12:00:00Z`);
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
