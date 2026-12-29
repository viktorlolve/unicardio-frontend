import { apiBlob } from '../services/api.js';

function guardarBlob(blob, nombre) {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** Descarga el PDF genérico de un estudio con el token de la sesión actual. */
export async function descargarPdfEstudio(estudio) {
  const { blob, nombre } = await apiBlob(`/estudios/${estudio.id}/pdf`);
  guardarBlob(blob, nombre || `estudio-${estudio.id}.pdf`);
}

/** Descarga el informe PDF de una medición de composición corporal. */
export async function descargarPdfComposicion(medicion) {
  const { blob, nombre } = await apiBlob(`/composicion-corporal/${medicion.id}/pdf`);
  guardarBlob(blob, nombre || `composicion-corporal-${medicion.id}.pdf`);
}
