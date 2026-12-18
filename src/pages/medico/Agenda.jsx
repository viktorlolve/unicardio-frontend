import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Clock3,
  Loader2,
  MapPin,
  UserRound,
  XCircle,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import RegistrarEstudioModal from '../../components/estudios/RegistrarEstudioModal.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { configEstadoCita } from '../../data/estados.js';
import {
  fechaCalendario,
  fechaInput,
  hora,
  hoyISO,
  nombreCorto,
  sumarDiasISO,
} from '../../utils/formato.js';

const ACCIONES = {
  confirmar: { ruta: 'confirmar', exito: 'Cita confirmada correctamente.' },
  completar: { ruta: 'completar', exito: 'Cita marcada como completada.' },
  no_asistio: { ruta: 'no-asistio', exito: 'Inasistencia registrada en la agenda.' },
  cancelar: { ruta: 'cancelar', exito: 'Cita cancelada. El bloque quedó liberado.' },
};

export default function Agenda() {
  const { esStaff } = useAuth();
  const { notificar } = useToast();
  const [fecha, setFecha] = useState(hoyISO());
  const [medicoId, setMedicoId] = useState('');
  const [cancelando, setCancelando] = useState(null);
  const [accionando, setAccionando] = useState(null);
  const [registro, setRegistro] = useState(null);

  const { datos: medicos } = useFetch('/medicos', { activo: esStaff });
  const ruta = `/citas/agenda?fecha=${fecha}${medicoId ? `&medico_id=${medicoId}` : ''}`;
  const { datos, cargando, error, recargar } = useFetch(ruta);

  const citas = datos?.citas ?? [];
  const resumen = datos?.resumen ?? { total: 0 };

  const ejecutar = async (cita, tipo) => {
    const accion = ACCIONES[tipo];
    if (!accion) return;
    setAccionando(`${cita.id}:${tipo}`);
    try {
      await api(`/citas/${cita.id}/${accion.ruta}`, { method: 'POST' });
      notificar(accion.exito);
      setCancelando(null);
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setAccionando(null);
    }
  };

  const ocupado = (cita, tipo) => accionando === `${cita.id}:${tipo}`;

  const abrirRegistro = (cita) => {
    const pacienteId = cita.paciente?.id ?? cita.paciente_id ?? null;
    if (!pacienteId) return;
    setRegistro({
      paciente: {
        id: pacienteId,
        nombre: cita.paciente?.nombre ?? 'Paciente',
      },
      medicoId: cita.medico_id ?? cita.medico?.id ?? null,
      fecha: fechaInput(cita.fecha_hora) || fecha,
    });
  };

  const alGuardarEstudio = () => {
    setRegistro(null);
    notificar('Estudio registrado.');
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Agenda médica</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
            Citas y confirmaciones
          </h1>
          <p className="mt-1 text-sm text-tinta/60">
            {esStaff
              ? 'Confirme apartados, registre asistencias y controle el movimiento del día.'
              : 'Su agenda de consultas, con confirmaciones y seguimiento en tiempo real.'}
          </p>
        </div>
        <Link to="/medico/pacientes" className="btn-secondary self-start sm:self-auto">
          <UserRound size={16} />
          Ver pacientes
        </Link>
      </header>

      <section className="card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFecha((actual) => sumarDiasISO(actual, -1))}
              className="btn-icon border border-linea"
              aria-label="Día anterior"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="min-w-0 flex-1 text-center lg:min-w-[220px]">
              <p className="text-[11px] font-medium text-carmesi">
                {fecha === hoyISO() ? 'Hoy' : 'Fecha seleccionada'}
              </p>
              <p className="truncate text-sm font-semibold text-tinta">
                {fechaCalendario(fecha)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFecha((actual) => sumarDiasISO(actual, 1))}
              className="btn-icon border border-linea"
              aria-label="Día siguiente"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {fecha !== hoyISO() && (
              <button
                type="button"
                onClick={() => setFecha(hoyISO())}
                className="btn-secondary btn-sm justify-center"
              >
                <CalendarDays size={14} />
                Ir a hoy
              </button>
            )}
            <input
              type="date"
              value={fecha}
              onChange={(evento) => setFecha(evento.target.value || hoyISO())}
              className="input py-2 sm:w-auto"
              aria-label="Seleccionar fecha de la agenda"
            />
            {esStaff && (
              <select
                value={medicoId}
                onChange={(evento) => setMedicoId(evento.target.value)}
                className="input py-2 sm:w-auto"
                aria-label="Filtrar por médico"
              >
                <option value="">Todos los médicos</option>
                {(medicos ?? []).map((medico) => (
                  <option key={medico.id} value={medico.id}>
                    {medico.nombre}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { clave: 'total', etiqueta: 'Total del día', clase: 'text-tinta' },
          { clave: 'apartada', etiqueta: 'Por confirmar', clase: 'text-cat-laboratorio' },
          { clave: 'confirmada', etiqueta: 'Confirmadas', clase: 'text-cat-imagen' },
          { clave: 'completada', etiqueta: 'Completadas', clase: 'text-cat-consulta' },
        ].map((item) => {
          const config = configEstadoCita(item.clave);
          return (
            <div key={item.clave} className="card px-4 py-3">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-tinta/55">
                {item.clave !== 'total' && (
                  <span className={`h-1.5 w-1.5 rounded-full ${config.punto}`} />
                )}
                {item.etiqueta}
              </p>
              <p className={`dato-clinico mt-1 text-2xl font-medium ${item.clase}`}>
                {item.clave === 'total' ? resumen.total ?? 0 : resumen[item.clave] ?? 0}
              </p>
            </div>
          );
        })}
      </div>

      {cargando && !datos && <Cargando filas={4} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-tinta">
              Movimiento de {fecha === hoyISO() ? 'hoy' : 'la fecha'}
            </h2>
            {cargando && <Loader2 size={16} className="animate-spin text-carmesi/70" />}
          </div>

          {citas.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={CalendarDays}
                titulo="No hay citas para este día"
                descripcion="Seleccione otra fecha o revise los apartados pendientes de confirmación."
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {citas.map((cita) => {
                const config = configEstadoCita(cita.estado);
                const activa = ['apartada', 'confirmada', 'recordatorio_enviado'].includes(
                  cita.estado
                );
                return (
                  <article key={cita.id} className="card overflow-hidden">
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3 sm:w-44 sm:shrink-0">
                        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-papel ring-1 ring-linea">
                          <span className="dato-clinico text-base font-medium leading-none text-tinta">
                            {hora(cita.fecha_hora)}
                          </span>
                          <span className="mt-1 text-[10px] font-medium text-tinta/50">
                            {cita.duracion_minutos} min
                          </span>
                        </div>
                        <div className="sm:hidden">
                          <Badge {...config} />
                        </div>
                      </div>

                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar nombre={cita.paciente?.nombre} tamano="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {cita.paciente?.id ? (
                              <Link
                                to={`/medico/pacientes/${cita.paciente.id}`}
                                className="truncate text-sm font-semibold text-tinta hover:text-carmesi"
                              >
                                {cita.paciente.nombre}
                              </Link>
                            ) : (
                              <span className="text-sm font-semibold text-tinta">
                                Bloque sin paciente
                              </span>
                            )}
                            <span className="hidden sm:inline-flex">
                              <Badge {...config} />
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs font-medium text-tinta/60">
                            {cita.motivo_consulta || 'Consulta cardiológica'}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-tinta/50">
                            <MapPin size={11} />
                            {cita.sede?.nombre || 'Sede Principal'} ·{' '}
                            {nombreCorto(cita.medico?.nombre || '')}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        {cita.estado === 'apartada' && (
                          <button
                            type="button"
                            onClick={() => ejecutar(cita, 'confirmar')}
                            disabled={Boolean(accionando)}
                            className="btn-primary btn-sm"
                          >
                            {ocupado(cita, 'confirmar') ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Check size={14} />
                            )}
                            Confirmar
                          </button>
                        )}

                        {['confirmada', 'recordatorio_enviado'].includes(cita.estado) && (
                          <>
                            <button
                              type="button"
                              onClick={() => ejecutar(cita, 'completar')}
                              disabled={Boolean(accionando)}
                              className="btn-primary btn-sm"
                            >
                              {ocupado(cita, 'completar') ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={14} />
                              )}
                              Completar
                            </button>
                            <button
                              type="button"
                              onClick={() => ejecutar(cita, 'no_asistio')}
                              disabled={Boolean(accionando)}
                              className="btn-secondary btn-sm"
                            >
                              {ocupado(cita, 'no_asistio') ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Ban size={14} />
                              )}
                              No asistió
                            </button>
                          </>
                        )}

                        {activa && (
                          <button
                            type="button"
                            onClick={() => setCancelando(cita)}
                            disabled={Boolean(accionando)}
                            className="btn-danger btn-sm"
                          >
                            <XCircle size={14} />
                            Cancelar
                          </button>
                        )}

                        {cita.paciente?.id && (
                          <button
                            type="button"
                            onClick={() => abrirRegistro(cita)}
                            className="btn-secondary btn-sm"
                          >
                            <ClipboardPlus size={14} />
                            Registrar consulta
                          </button>
                        )}

                        {!activa && !cita.paciente?.id && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-tinta/50">
                            <Clock3 size={12} />
                            Sin acciones pendientes
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      <p className="rounded-xl bg-linea/45 px-4 py-3 text-[11px] leading-relaxed text-tinta/60">
        Las citas apartadas por un paciente se liberan automáticamente si no se confirman
        dentro del tiempo de reserva. Los horarios se muestran en hora de Venezuela.
      </p>

      <Modal
        abierto={Boolean(cancelando)}
        onCerrar={() => {
          if (!accionando) setCancelando(null);
        }}
        titulo="Cancelar cita"
        descripcion={
          cancelando
            ? `Se cancelará la cita de ${cancelando.paciente?.nombre} del ${fechaCalendario(
 fechaInput(cancelando.fecha_hora)
 )} a las ${hora(cancelando.fecha_hora)}.`
            : ''
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-papel px-4 py-3 text-xs leading-relaxed text-tinta/65 ring-1 ring-inset ring-linea">
            El bloque volverá a quedar disponible para otros pacientes. Esta acción no se
            puede deshacer.
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setCancelando(null)}
              className="btn-secondary"
              disabled={Boolean(accionando)}
            >
              Volver
            </button>
            <button
              type="button"
              onClick={() => ejecutar(cancelando, 'cancelar')}
              className="btn-danger"
              disabled={Boolean(accionando)}
            >
              {cancelando && ocupado(cancelando, 'cancelar') ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <XCircle size={16} />
              )}
              Sí, cancelar cita
            </button>
          </div>
        </div>
      </Modal>

      <RegistrarEstudioModal
        abierto={Boolean(registro)}
        onCerrar={() => setRegistro(null)}
        paciente={registro?.paciente}
        medicoId={registro?.medicoId}
        fecha={registro?.fecha}
        onGuardado={alGuardarEstudio}
      />
    </div>
  );
}
