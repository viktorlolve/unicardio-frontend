import { apiBlob } from '../services/api.js';

/** Descarga el PDF genérico de un estudio con el token de la sesión actual. */
export async function descargarPdfEstudio(estudio) {
  const { blob, nombre } = await apiBlob(`/estudios/${estudio.id}/pdf`);
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre || `estudio-${estudio.id}.pdf`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
