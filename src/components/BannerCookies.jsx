import { useEffect, useState } from 'react';
import { Cookie } from 'lucide-react';
import BarraAvisoInferior from './BarraAvisoInferior.jsx';

export const COOKIES_CLAVE = 'unicardioha_cookies_estado';

/**
 * Banner de cookies no bloqueante. El estado vive solo en localStorage del
 * navegador (nunca en el backend) y se muestra una sola vez.
 */
export default function BannerCookies({ fija = true }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIES_CLAVE)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const decidir = (valor) => {
    try {
      localStorage.setItem(COOKIES_CLAVE, valor);
    } catch {
      // Si el navegador bloquea localStorage, se oculta solo en esta sesión.
    }
    setVisible(false);
  };

  return (
    <BarraAvisoInferior abierto={visible} fija={fija} etiqueta="Preferencia de cookies">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Cookie size={18} className="mt-0.5 shrink-0 text-carmesi" />
          <p className="text-xs leading-relaxed text-tinta/70">
            Usamos cookies necesarias para el funcionamiento del portal y para recordar tus
            preferencias en este navegador. Puedes aceptarlas o rechazarlas sin dejar de usar
            el sitio.
          </p>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => decidir('rechazadas')}
            className="btn-ghost btn-sm"
          >
            Rechazar
          </button>
          <button
            type="button"
            onClick={() => decidir('aceptadas')}
            className="btn-primary btn-sm"
          >
            Aceptar
          </button>
        </div>
      </div>
    </BarraAvisoInferior>
  );
}
