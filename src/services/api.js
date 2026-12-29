const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
export const TOKEN_KEY = 'unicardioha_token';

export class ErrorApi extends Error {
  constructor(mensaje, status, detalles = []) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
    this.detalles = detalles;
  }
}

export function tokenGuardado() {
  return localStorage.getItem(TOKEN_KEY);
}

export async function api(
  ruta,
  { method = 'GET', body, token = tokenGuardado(), headers = {} } = {}
) {
  let respuesta;
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ErrorApi(
      'No se pudo conectar con el servidor. Verifique su conexión e intente nuevamente.',
      0
    );
  }

  let json = null;
  try {
    json = await respuesta.json();
  } catch {
    json = null;
  }

  if (!respuesta.ok) {
    throw new ErrorApi(
      json?.error || 'No se pudo completar la solicitud.',
      respuesta.status,
      json?.detalles
    );
  }

  if (json && typeof json === 'object' && Object.prototype.hasOwnProperty.call(json, 'datos')) {
    return json.datos;
  }
  return json;
}

/**
 * Envía un archivo binario (ej. PDF) como cuerpo de la solicitud y devuelve el
 * campo `datos` de la respuesta JSON.
 */
export async function apiArchivo(
  ruta,
  {
    method = 'POST',
    body,
    tipoContenido = 'application/octet-stream',
    token = tokenGuardado(),
  } = {}
) {
  let respuesta;
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': tipoContenido } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body,
    });
  } catch {
    throw new ErrorApi(
      'No se pudo conectar con el servidor. Verifique su conexión e intente nuevamente.',
      0
    );
  }

  let json = null;
  try {
    json = await respuesta.json();
  } catch {
    json = null;
  }

  if (!respuesta.ok) {
    throw new ErrorApi(
      json?.error || 'No se pudo completar la solicitud.',
      respuesta.status,
      json?.detalles
    );
  }

  if (json && typeof json === 'object' && Object.prototype.hasOwnProperty.call(json, 'datos')) {
    return json.datos;
  }
  return json;
}

/**
 * Descarga un archivo binario (ej. PDF) con el token de sesión.
 * Devuelve `{ blob, nombre }`, donde `nombre` sale de Content-Disposition.
 */
export async function apiBlob(ruta, { token = tokenGuardado() } = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new ErrorApi(
      'No se pudo conectar con el servidor. Verifique su conexión e intente nuevamente.',
      0
    );
  }

  if (!respuesta.ok) {
    let json = null;
    try {
      json = await respuesta.json();
    } catch {
      json = null;
    }
    throw new ErrorApi(
      json?.error || 'No se pudo descargar el archivo.',
      respuesta.status,
      json?.detalles
    );
  }

  const disposicion = respuesta.headers.get('Content-Disposition') || '';
  const coincidencia =
    disposicion.match(/filename\*=UTF-8''([^;]+)/i) ||
    disposicion.match(/filename="?([^";]+)"?/i);
  let nombre = coincidencia?.[1] ?? null;
  if (nombre) {
    try {
      nombre = decodeURIComponent(nombre);
    } catch {
      // Se conserva tal cual si no viene percent-encoded.
    }
  }

  return { blob: await respuesta.blob(), nombre };
}
