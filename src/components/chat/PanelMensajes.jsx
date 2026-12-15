import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MessageCircle, Send, Loader2 } from 'lucide-react';
import { api } from '../../services/api.js';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { fechaInput, fechaMedia, hora } from '../../utils/formato.js';
import Avatar from '../Avatar.jsx';
import EmptyState from '../EmptyState.jsx';
import { ErrorEstado } from '../Cargando.jsx';

export default function PanelMensajes({
  conversacionId,
  titulo,
  subtitulo,
  onVolver,
  className = '',
  nota = 'Este canal es para consultas no urgentes. Ante una emergencia, acuda al centro de salud más cercano.',
}) {
  const { usuario } = useAuth();
  const { notificar } = useToast();
  const { datos, cargando, error, setDatos, recargar } = useFetch(
    conversacionId ? `/conversaciones/${conversacionId}/mensajes` : null,
    { activo: Boolean(conversacionId), intervalo: 8000 }
  );
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const fondoRef = useRef(null);

  const mensajes = datos?.mensajes ?? [];
  const conversacion = datos?.conversacion;

  const tituloFinal =
    titulo ||
    (usuario?.rol === 'paciente'
      ? conversacion?.medico?.nombre
      : conversacion?.paciente?.nombre) ||
    'Conversación';

  const subtituloFinal =
    subtitulo ||
    (usuario?.rol === 'paciente'
      ? conversacion?.medico?.especialidad || 'Médico tratante'
      : 'Paciente');

  useEffect(() => {
    if (fondoRef.current) {
      fondoRef.current.scrollTop = fondoRef.current.scrollHeight;
    }
  }, [mensajes.length, conversacionId]);

  useEffect(() => {
    setTexto('');
  }, [conversacionId]);

  const enviar = async (evento) => {
    evento.preventDefault();
    const contenido = texto.trim();
    if (!contenido || enviando || !conversacionId) return;

    setEnviando(true);
    try {
      const mensaje = await api(`/conversaciones/${conversacionId}/mensajes`, {
        method: 'POST',
        body: { contenido },
      });
      setDatos((previo) =>
        previo ? { ...previo, mensajes: [...previo.mensajes, mensaje] } : previo
      );
      setTexto('');
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section
      className={`card flex min-h-[520px] flex-col overflow-hidden ${className}`}
      aria-label="Conversación"
    >
      <header className="flex items-center gap-3 border-b border-slate-100 bg-white px-4 py-3.5 sm:px-5">
        {onVolver && (
          <button
            type="button"
            onClick={onVolver}
            className="btn-icon -ml-1 lg:hidden"
            aria-label="Volver a conversaciones"
          >
            <ArrowLeft size={19} />
          </button>
        )}
        <Avatar nombre={tituloFinal} tamano="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-ink-900">{tituloFinal}</p>
          <p className="truncate text-xs font-medium text-ink-400">{subtituloFinal}</p>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Seguro
        </span>
      </header>

      <div
        ref={fondoRef}
        className="flex-1 space-y-3 overflow-y-auto bg-[radial-gradient(circle_at_top_left,_#eef8f5,_#f8fbfa_55%)] px-4 py-5 sm:px-5"
      >
        {!conversacionId && (
          <EmptyState
            icono={MessageCircle}
            titulo="Seleccione una conversación"
            descripcion="Elija un paciente de la lista para ver el historial de mensajes."
            compacto
          />
        )}

        {conversacionId && cargando && !datos && (
          <div className="space-y-3">
            <div className="skeleton h-10 w-2/3" />
            <div className="skeleton ml-auto h-10 w-1/2" />
            <div className="skeleton h-10 w-3/5" />
          </div>
        )}

        {conversacionId && error && !datos && (
          <ErrorEstado error={error} onReintentar={recargar} compacto />
        )}

        {conversacionId && datos && mensajes.length === 0 && (
          <EmptyState
            icono={MessageCircle}
            titulo="Aún no hay mensajes"
            descripcion="Escriba el primer mensaje para iniciar la conversación."
            compacto
          />
        )}

        {mensajes.map((mensaje, indice) => {
          const propio = mensaje.autor_id === usuario?.id;
          const diaActual = fechaInput(mensaje.created_at);
          const diaAnterior =
            indice > 0 ? fechaInput(mensajes[indice - 1].created_at) : null;
          const mostrarDia = diaActual !== diaAnterior;

          return (
            <div key={mensaje.id}>
              {mostrarDia && (
                <div className="my-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-slate-200/70" />
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink-400 ring-1 ring-slate-200">
                    {fechaMedia(mensaje.created_at)}
                  </span>
                  <span className="h-px flex-1 bg-slate-200/70" />
                </div>
              )}
              <div className={`flex ${propio ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] sm:max-w-[72%] ${propio ? 'items-end' : 'items-start'}`}>
                  {!propio && (
                    <p className="mb-1 ml-1 text-[10px] font-bold uppercase tracking-wide text-ink-400">
                      {mensaje.autor?.nombre || (mensaje.autor_rol === 'medico' ? 'Médico' : 'Paciente')}
                    </p>
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                      propio
                        ? 'rounded-br-md bg-brand-800 text-white'
                        : 'rounded-bl-md border border-slate-100 bg-white text-ink-900'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{mensaje.contenido}</p>
                  </div>
                  <p
                    className={`mt-1 px-1 text-[10px] font-medium text-ink-400 ${
                      propio ? 'text-right' : ''
                    }`}
                  >
                    {hora(mensaje.created_at)}
                    {propio && !mensaje.leido ? ' · Enviado' : ''}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={enviar}
        className="border-t border-slate-100 bg-white px-3 pb-3 pt-3 sm:px-5 sm:pb-4"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder={conversacionId ? 'Escriba un mensaje…' : 'Seleccione una conversación'}
            disabled={!conversacionId}
            maxLength={2000}
            className="input rounded-full px-4"
            aria-label="Mensaje"
          />
          <button
            type="submit"
            disabled={!conversacionId || !texto.trim() || enviando}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-800 text-white transition hover:bg-brand-900 disabled:opacity-40"
            aria-label="Enviar mensaje"
          >
            {enviando ? <Loader2 size={18} className="animate-spin" /> : <Send size={17} />}
          </button>
        </div>
        <p className="mt-2 px-2 text-[11px] leading-snug text-ink-400">{nota}</p>
      </form>
    </section>
  );
}
