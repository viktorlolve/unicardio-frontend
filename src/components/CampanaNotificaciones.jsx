import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BellRing,
  CalendarCheck2,
  CalendarClock,
  CalendarX,
  CheckCheck,
  FileHeart,
  MessageCircle,
} from 'lucide-react';
import Modal from './Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useToast } from '../hooks/useToast.jsx';
import { api } from '../services/api.js';
import {
  fechaInput,
  fechaMedia,
  hoyISO,
  hora,
  sumarDiasISO,
} from '../utils/formato.js';

const ICONOS = {
  cita_confirmada: CalendarCheck2,
  cita_reagendada: CalendarClock,
  cita_cancelada: CalendarX,
  recordatorio_cita: BellRing,
  mensaje_chat: MessageCircle,
  nuevo_estudio: FileHeart,
};

export default function CampanaNotificaciones({ oscuro = false }) {
  const navigate = useNavigate();
  const { notificar } = useToast();
  const {
    datos: contadorDatos,
    recargar: recargarContador,
    setDatos: setContadorDatos,
  } = useFetch('/notificaciones/no-leidas/contador', { intervalo: 30000 });

  const noLeidas = contadorDatos?.no_leidas ?? 0;
  const [abierto, setAbierto] = useState(false);
  const [lista, setLista] = useState([]);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [marcandoTodas, setMarcandoTodas] = useState(false);

  const cargarLista = useCallback(
    async (silencioso = false) => {
      if (!silencioso) setCargandoLista(true);
      try {
        const datos = await api('/notificaciones');
        setLista(Array.isArray(datos) ? datos : []);
      } catch (err) {
        if (!silencioso) notificar(err.message, 'error');
      } finally {
        if (!silencioso) setCargandoLista(false);
      }
    },
    [notificar]
  );

  useEffect(() => {
    if (abierto) cargarLista();
  }, [abierto, cargarLista]);

  const grupos = useMemo(() => {
    const hoy = hoyISO();
    const ayer = sumarDiasISO(hoy, -1);
    const mapa = new Map();
    for (const notificacion of lista) {
      const dia = fechaInput(notificacion.created_at) || 'sin-fecha';
      if (!mapa.has(dia)) {
        const etiqueta =
          dia === hoy
            ? 'Hoy'
            : dia === ayer
              ? 'Ayer'
              : notificacion.created_at
                ? fechaMedia(notificacion.created_at)
                : 'Sin fecha';
        mapa.set(dia, { dia, etiqueta, items: [] });
      }
      mapa.get(dia).items.push(notificacion);
    }
    return [...mapa.values()];
  }, [lista]);

  const abrirNotificacion = async (notificacion) => {
    if (!notificacion.leida) {
      setLista((actual) =>
        actual.map((item) =>
          item.id === notificacion.id ? { ...item, leida: true } : item
        )
      );
      setContadorDatos({ no_leidas: Math.max(0, noLeidas - 1) });
      try {
        await api(`/notificaciones/${notificacion.id}/leida`, { method: 'PATCH' });
      } catch {
        recargarContador(true);
        cargarLista(true);
      }
    }
    setAbierto(false);
    const ruta = notificacion.data?.ruta;
    if (typeof ruta === 'string' && ruta.startsWith('/')) {
      navigate(ruta);
    }
  };

  const marcarTodas = async () => {
    setMarcandoTodas(true);
    try {
      await api('/notificaciones/leer-todas', { method: 'PATCH' });
      setLista((actual) => actual.map((item) => ({ ...item, leida: true })));
      setContadorDatos({ no_leidas: 0 });
      notificar('Notificaciones marcadas como leídas.');
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setMarcandoTodas(false);
    }
  };

  const hayNoLeidas = lista.some((item) => !item.leida) || noLeidas > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className={
          oscuro
            ? 'relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white'
            : 'btn-icon relative'
        }
        aria-label={
          noLeidas > 0
            ? `Notificaciones, ${noLeidas} sin leer`
            : 'Notificaciones'
        }
        title="Notificaciones"
      >
        <Bell size={18} />
        {noLeidas > 0 && (
          <span
            className={`dato-clinico absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-semibold ${
              oscuro
                ? 'bg-papel text-carmesi ring-2 ring-tinta'
                : 'bg-carmesi text-white ring-2 ring-white'
            }`}
          >
            {noLeidas > 99 ? '99+' : noLeidas}
          </span>
        )}
      </button>

      <Modal
        abierto={abierto}
        onCerrar={() => setAbierto(false)}
        titulo="Notificaciones"
        descripcion="Avisos de citas, mensajes y estudios."
        ancho="max-w-lg"
        pie={
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-tinta/55">
              {noLeidas > 0
                ? `${noLeidas} sin leer`
                : 'Estás al día con tus avisos.'}
            </span>
            <button
              type="button"
              onClick={marcarTodas}
              disabled={marcandoTodas || !hayNoLeidas}
              className="btn-secondary btn-sm"
            >
              <CheckCheck size={14} />
              {marcandoTodas ? 'Marcando…' : 'Marcar todas como leídas'}
            </button>
          </div>
        }
      >
        {cargandoLista && lista.length === 0 && (
          <div className="space-y-2.5">
            <div className="skeleton h-16 w-full rounded-xl" />
            <div className="skeleton h-16 w-full rounded-xl" />
            <div className="skeleton h-16 w-full rounded-xl" />
          </div>
        )}

        {!cargandoLista && lista.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
            <Bell size={22} className="text-tinta/25" />
            <p className="text-sm font-medium text-tinta/65">
              No tienes notificaciones por ahora.
            </p>
          </div>
        )}

        {lista.length > 0 && (
          <div className="space-y-4">
            {grupos.map((grupo) => (
              <section key={grupo.dia}>
                <h4 className="mb-1.5 px-1 text-[11px] font-semibold text-tinta/50">
                  {grupo.etiqueta}
                </h4>
                <div className="space-y-1">
                  {grupo.items.map((notificacion) => {
                    const Icono = ICONOS[notificacion.tipo] || Bell;
                    return (
                      <button
                        key={notificacion.id}
                        type="button"
                        onClick={() => abrirNotificacion(notificacion)}
                        className={`flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-papel ${
                          notificacion.leida ? '' : 'bg-carmesi/[0.04]'
                        }`}
                      >
                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-papel text-tinta/60 ring-1 ring-inset ring-linea">
                          <Icono size={15} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-tinta">
                              {notificacion.titulo}
                            </span>
                            <span className="dato-clinico shrink-0 text-[10px] text-tinta/45">
                              {hora(notificacion.created_at)}
                            </span>
                          </span>
                          {notificacion.mensaje && (
                            <span className="mt-0.5 block text-[11px] leading-relaxed text-tinta/60">
                              {notificacion.mensaje}
                            </span>
                          )}
                        </span>
                        {!notificacion.leida && (
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-carmesi"
                            aria-label="Sin leer"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
}
