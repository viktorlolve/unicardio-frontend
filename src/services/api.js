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

  return json?.datos ?? json;
}
