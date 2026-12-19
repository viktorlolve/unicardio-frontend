import { useEffect, useState } from 'react';
import { BellRing, Loader2 } from 'lucide-react';
import BarraAvisoInferior from './BarraAvisoInferior.jsx';
import { PUSH_SESION_KEY, useAuth } from '../hooks/useAuth.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { api } from '../services/api.js';

/**
 * Ventana inferior de opt-in a notificaciones push.
 * - `no_preguntado`: se muestra.
 * - `concedido` / `denegado`: no vuelve a mostrarse.
 * - `pospuesto`: se oculta en esta sesión y reaparece en la próxima.
 */
export default function VentanaNotificacionesPush({ fija = true }) {
  const { usuario, actualizarUsuario } = useAuth();
  const { notificar } = useToast();
  const [visible, setVisible] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const estado = usuario?.notificaciones_push_estado ?? 'no_preguntado';

  useEffect(() => {
    if (!usuario) {
      setVisible(false);
      return;
    }
    if (estado === 'concedido' || estado === 'denegado') {
      setVisible(false);
      return;
    }
    if (estado === 'pospuesto') {
      let pospuestoEnSesion = false;
      try {
        pospuestoEnSesion = sessionStorage.getItem(PUSH_SESION_KEY) === '1';
      } catch {
        pospuestoEnSesion = false;
      }
      setVisible(!pospuestoEnSesion);
      return;
    }
    setVisible(true);
  }, [usuario, estado]);

  const guardarEstado = async (nuevoEstado) => {
    const estadoAnterior = estado;
    if (nuevoEstado === 'pospuesto') {
      try {
        sessionStorage.setItem(PUSH_SESION_KEY, '1');
      } catch {
        // Sin sessionStorage igual se oculta hasta la próxima recarga.
      }
    }
    setVisible(false);
    actualizarUsuario({ notificaciones_push_estado: nuevoEstado });
    try {
      const actualizado = await api('/usuarios/mi-cuenta/notificaciones-push', {
        method: 'PATCH',
        body: { estado: nuevoEstado },
      });
      if (actualizado) actualizarUsuario(actualizado);
      return true;
    } catch (err) {
      actualizarUsuario({ notificaciones_push_estado: estadoAnterior });
      notificar(err.message || 'No se pudo guardar tu preferencia.', 'error');
      return false;
    }
  };

  const activar = async () => {
    if (procesando) return;
    setProcesando(true);
    try {
      let resultado = 'denegado';
      if (typeof window !== 'undefined' && 'Notification' in window) {
        try {
          const permiso = await Notification.requestPermission();
          if (permiso === 'granted') resultado = 'concedido';
          else if (permiso === 'denied') resultado = 'denegado';
          else resultado = 'pospuesto';
        } catch {
          resultado = 'denegado';
        }
      }
      const guardado = await guardarEstado(resultado);
      if (guardado && resultado === 'concedido') {
        notificar('Notificaciones push activadas.');
      }
    } finally {
      setProcesando(false);
    }
  };

  const posponer = async () => {
    if (procesando) return;
    setProcesando(true);
    try {
      await guardarEstado('pospuesto');
    } finally {
      setProcesando(false);
    }
  };

  // Cerrar al pulsar fuera del aviso (sobre el telón) o con la tecla Esc.
  // Tiene el mismo efecto que "Ahora no": pospone para esta sesión.
  const cerrar = () => {
    posponer();
  };

  useEffect(() => {
    if (!visible) return undefined;

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const alPresionar = (evento) => {
      if (evento.key === 'Escape') cerrar();
    };
    window.addEventListener('keydown', alPresionar);

    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener('keydown', alPresionar);
    };
  }, [visible, cerrar]);

  return (
    <>
      {visible && (
        <div
          className="fixed inset-0 z-50 bg-tinta/45 backdrop-blur-[2px]"
          onClick={cerrar}
          aria-hidden="true"
        />
      )}
      <BarraAvisoInferior
        abierto={visible}
        fija={fija}
        etiqueta="Activar notificaciones push"
      >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cat-biometria-bg text-cat-biometria ring-1 ring-inset ring-cat-biometria/20">
            <BellRing size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold text-tinta">
              ¿Quieres recibir avisos de citas y mensajes?
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-tinta/60">
              Activa las notificaciones de este navegador para enterarte de confirmaciones,
              reagendamientos y recordatorios.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={posponer}
            disabled={procesando}
            className="btn-ghost btn-sm"
          >
            Ahora no
          </button>
          <button
            type="button"
            onClick={activar}
            disabled={procesando}
            className="btn-primary btn-sm"
          >
            {procesando ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <BellRing size={14} />
            )}
            Activar
          </button>
        </div>
      </div>
      </BarraAvisoInferior>
    </>
  );
}
