import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, Plus, Search, Send } from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import { ErrorEstado } from '../../components/Cargando.jsx';
import PanelMensajes from '../../components/chat/PanelMensajes.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import {
  fechaInput,
  fechaMedia,
  hora,
  hoyISO,
  truncar,
} from '../../utils/formato.js';

export default function ChatMedico() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notificar } = useToast();
  const { datos, error, recargar } = useFetch('/conversaciones/mias', {
    intervalo: 15000,
  });

  const [busqueda, setBusqueda] = useState('');
  const [modalNueva, setModalNueva] = useState(false);
  const [pacienteNuevo, setPacienteNuevo] = useState('');
  const [creando, setCreando] = useState(false);
  const [errorNueva, setErrorNueva] = useState('');

  const pacientes = useFetch('/pacientes', { activo: modalNueva });
  const conversaciones = datos ?? [];
  const noLeidos = conversaciones.reduce(
    (total, conversacion) => total + (conversacion.no_leidos || 0),
    0
  );

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return conversaciones;
    return conversaciones.filter((conversacion) => {
      const nombre = conversacion.paciente?.nombre?.toLowerCase() || '';
      const ultimo = conversacion.ultimo_mensaje?.contenido?.toLowerCase() || '';
      return nombre.includes(texto) || ultimo.includes(texto);
    });
  }, [conversaciones, busqueda]);

  const abrirNueva = () => {
    setPacienteNuevo('');
    setErrorNueva('');
    setModalNueva(true);
  };

  const crearConversacion = async (evento) => {
    evento.preventDefault();
    if (!pacienteNuevo) {
      setErrorNueva('Seleccione un paciente para iniciar la conversación.');
      return;
    }
    setCreando(true);
    setErrorNueva('');
    try {
      const conversacion = await api('/conversaciones', {
        method: 'POST',
        body: { paciente_id: pacienteNuevo },
      });
      setModalNueva(false);
      setPacienteNuevo('');
      await recargar(true);
      navigate(`/medico/chat/${conversacion.id}`);
      notificar('Conversación abierta.');
    } catch (err) {
      setErrorNueva(err.message);
    } finally {
      setCreando(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Mensajería clínica</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
            Conversaciones con pacientes
            {noLeidos > 0 && (
              <span className="dato-clinico ml-2 inline-flex align-middle rounded-full bg-carmesi px-2.5 py-0.5 text-[11px] font-medium text-white">
                {noLeidos} sin leer
              </span>
            )}
          </h1>
          <p className="mt-1 text-sm text-tinta/60">
            Consultas no urgentes entre cada paciente y su médico tratante. Los mensajes se
            actualizan automáticamente.
          </p>
        </div>
        <button type="button" onClick={abrirNueva} className="btn-primary self-start sm:self-auto">
          <Plus size={16} />
          Nueva conversación
        </button>
      </header>

      <div className="grid gap-4 lg:grid-cols-[330px_minmax(0,1fr)]">
        <section
          className={`card flex max-h-[680px] min-h-[520px] flex-col overflow-hidden ${
            id ? 'hidden lg:flex' : 'flex'
          }`}
          aria-label="Lista de conversaciones"
        >
          <div className="border-b border-linea/70 p-3.5">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
              />
              <input
                type="search"
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
                placeholder="Buscar paciente o mensaje…"
                className="input py-2 pl-9 text-xs"
                aria-label="Buscar conversaciones"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {error && !datos && (
              <div className="p-4">
                <ErrorEstado error={error} onReintentar={recargar} compacto />
              </div>
            )}

            {!datos && !error && (
              <div className="space-y-3 p-4">
                {Array.from({ length: 4 }).map((_, indice) => (
                  <div key={indice} className="flex items-center gap-3">
                    <div className="skeleton h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3 w-2/3" />
                      <div className="skeleton h-2.5 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {datos && filtradas.length === 0 && (
              <EmptyState
                icono={MessageCircle}
                titulo={busqueda ? 'Sin coincidencias' : 'Aún no hay conversaciones'}
                descripcion={
                  busqueda
                    ? 'Pruebe con otro nombre o texto del mensaje.'
                    : 'Inicie una conversación con un paciente de su cartera.'
                }
                accion={
                  !busqueda ? (
                    <button type="button" onClick={abrirNueva} className="btn-secondary btn-sm">
                      <Plus size={14} />
                      Nueva conversación
                    </button>
                  ) : null
                }
                compacto
              />
            )}

            {filtradas.map((conversacion) => {
              const activa = conversacion.id === id;
              const ultimo = conversacion.ultimo_mensaje;
              const fechaUltimo = conversacion.updated_at;
              const esHoy = fechaInput(fechaUltimo) === hoyISO();
              return (
                <Link
                  key={conversacion.id}
                  to={`/medico/chat/${conversacion.id}`}
                  className={`flex items-start gap-3 border-b border-linea/70 px-4 py-3.5 transition ${
                    activa
                      ? 'bg-carmesi/5 ring-1 ring-inset ring-carmesi/10'
                      : 'hover:bg-papel'
                  }`}
                >
                  <Avatar nombre={conversacion.paciente?.nombre} tamano="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`truncate text-xs font-semibold ${
                          activa ? 'text-carmesi' : 'text-tinta'
                        }`}
                      >
                        {conversacion.paciente?.nombre}
                      </p>
                      <span className="shrink-0 text-[10px] font-medium text-tinta/50">
                        {esHoy ? hora(fechaUltimo) : fechaMedia(fechaUltimo)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p
                        className={`truncate text-[11px] leading-snug ${
                          conversacion.no_leidos > 0
                            ? 'font-semibold text-tinta/80'
                            : 'text-tinta/50'
                        }`}
                      >
                        {ultimo
                          ? `${ultimo.autor_rol === 'medico' ? 'Usted: ' : ''}${truncar(
                              ultimo.contenido,
                              44
                            )}`
                          : 'Sin mensajes aún'}
                      </p>
                      {conversacion.no_leidos > 0 && (
                        <span className="dato-clinico grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-carmesi px-1.5 text-[10px] font-medium text-white">
                          {conversacion.no_leidos}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="border-t border-linea/70 bg-papel/60 px-4 py-3">
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-tinta/50">
              <Send size={11} />
              {conversaciones.length} conversación(es) activa(s)
            </p>
          </div>
        </section>

        <div className={id ? 'min-w-0' : 'hidden min-w-0 lg:block'}>
          <PanelMensajes
            conversacionId={id || null}
            onVolver={() => navigate('/medico/chat')}
            className="max-h-[680px]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-linea/45 px-4 py-3 text-[11px] leading-relaxed text-tinta/60">
        <Badge
          etiqueta="Canal seguro"
          clase="bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/20"
          punto="bg-cat-imagen"
        />
        <span>
          El chat es para consultas administrativas y de seguimiento no urgente. No reemplaza
          una consulta médica ni la atención de emergencias.
        </span>
      </div>

      <Modal
        abierto={modalNueva}
        onCerrar={() => {
          if (!creando) setModalNueva(false);
        }}
        titulo="Nueva conversación"
        descripcion="Seleccione un paciente de su cartera. Si ya existe una conversación con él, se abrirá la existente."
      >
        <form onSubmit={crearConversacion} className="space-y-4">
          <div>
            <label className="label" htmlFor="chat-paciente">
              Paciente
            </label>
            <select
              id="chat-paciente"
              className="input"
              value={pacienteNuevo}
              onChange={(evento) => {
                setPacienteNuevo(evento.target.value);
                if (errorNueva) setErrorNueva('');
              }}
              disabled={pacientes.cargando || creando}
              required
            >
              <option value="">
                {pacientes.cargando ? 'Cargando pacientes…' : 'Seleccione un paciente…'}
              </option>
              {(pacientes.datos ?? []).map((paciente) => (
                <option key={paciente.id} value={paciente.id}>
                  {paciente.nombre}
                </option>
              ))}
            </select>
          </div>

          {pacientes.error && (
            <p className="flex items-start gap-1.5 text-xs font-medium text-alerta-clinica">
              <span aria-hidden="true">⚠</span>
              {pacientes.error.message}
            </p>
          )}

          {errorNueva && (
            <p
              role="alert"
              className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica"
            >
              <span aria-hidden="true">⚠</span>
              {errorNueva}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setModalNueva(false)}
              className="btn-secondary"
              disabled={creando}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={creando}>
              <MessageCircle size={16} />
              {creando ? 'Abriendo…' : 'Abrir conversación'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
