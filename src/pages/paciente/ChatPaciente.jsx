import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Clock3,
  Info,
  Lock,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import { ErrorEstado } from '../../components/Cargando.jsx';
import PanelMensajes from '../../components/chat/PanelMensajes.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';

export default function ChatPaciente() {
  const { datos, cargando, error, recargar } = useFetch('/conversaciones/mias', {
    intervalo: 20000,
  });
  const [creando, setCreando] = useState(false);
  const [errorCreacion, setErrorCreacion] = useState(null);
  const intentoRef = useRef(false);

  const crearConversacion = useCallback(async () => {
    setCreando(true);
    setErrorCreacion(null);
    try {
      await api('/conversaciones', { method: 'POST' });
      await recargar(true);
    } catch (err) {
      setErrorCreacion(err);
    } finally {
      setCreando(false);
    }
  }, [recargar]);

  useEffect(() => {
    if (!datos || datos.length > 0 || intentoRef.current) return;
    intentoRef.current = true;
    crearConversacion();
  }, [datos, crearConversacion]);

  const conversacion = datos?.[0] ?? null;
  const medico = conversacion?.medico;

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Mensajería segura</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Habla con tu médico
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta/60">
          Canal directo con tu médico tratante para dudas y seguimiento no urgente. Tus
          mensajes quedan protegidos en tu expediente.
        </p>
      </header>

      {cargando && !datos && (
        <div className="card min-h-[520px] p-5">
          <div className="flex items-center gap-3">
            <div className="skeleton h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3 w-40" />
              <div className="skeleton h-2.5 w-24" />
            </div>
          </div>
          <div className="mt-8 space-y-3">
            <div className="skeleton h-12 w-3/5" />
            <div className="skeleton ml-auto h-12 w-1/2" />
            <div className="skeleton h-12 w-2/5" />
          </div>
        </div>
      )}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && !conversacion && !errorCreacion && (
        <div className="card flex min-h-[360px] flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="skeleton h-12 w-12 rounded-2xl" />
          <p className="text-sm font-semibold text-tinta">
            {creando ? 'Preparando tu conversación…' : 'Abriendo tu canal con el médico…'}
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-tinta/60">
            Estamos habilitando tu espacio de mensajes con tu médico tratante.
          </p>
        </div>
      )}

      {datos && !conversacion && errorCreacion && (
        <ErrorEstado
          error={errorCreacion}
          onReintentar={() => {
            intentoRef.current = true;
            crearConversacion();
          }}
        />
      )}

      {conversacion && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <PanelMensajes
              conversacionId={conversacion.id}
              titulo={medico?.nombre}
              subtitulo={medico?.especialidad || 'Médico tratante'}
              className="h-[600px] max-h-[72vh]"
            />
          </div>

          <aside className="space-y-4">
            <section className="card p-5">
              <p className="eyebrow">Tu médico tratante</p>
              <div className="mt-4 flex items-center gap-3">
                <Avatar nombre={medico?.nombre} tamano="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-tinta">
                    {medico?.nombre}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-tinta/50">
                    {medico?.especialidad || 'Cardiología clínica'}
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-2 border-t border-linea/70 pt-4 text-[11px] text-tinta/60">
                {medico?.cedula_profesional && (
                  <p className="flex items-center gap-2">
                    <Stethoscope size={13} className="shrink-0 text-tinta/40" />
                    {medico.cedula_profesional}
                  </p>
                )}
                <p className="flex items-center gap-2">
                  <ShieldCheck size={13} className="shrink-0 text-tinta/40" />
                  Canal cifrado y privado
                </p>
                <p className="flex items-center gap-2">
                  <Clock3 size={13} className="shrink-0 text-carmesi/70" />
                  Respuesta en horario de consulta
                </p>
              </div>
            </section>

            <section className="card p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-tinta">
                <Info size={14} className="text-tinta/50" />
                Este canal no es para emergencias
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-tinta/60">
                Si tienes dolor en el pecho, falta de aire intensa, desmayo o palpitaciones
                persistentes, acude al servicio de emergencia más cercano. La unidad no maneja
                emergencias.
              </p>
            </section>

            <section className="flex items-start gap-2.5 rounded-xl bg-linea/45 px-4 py-3 text-[11px] leading-relaxed text-tinta/60">
              <Lock size={14} className="mt-0.5 shrink-0 text-carmesi" />
              <p>
                Solo tú y tu médico tratante pueden leer esta conversación. Los mensajes
                nuevos se actualizan automáticamente.
              </p>
            </section>
          </aside>
        </div>
      )}

    </div>
  );
}
