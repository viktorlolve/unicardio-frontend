import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CalendarPlus,
  Clock3,
  FlaskConical,
  History,
  Loader2,
  MapPin,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { configEstadoCita } from '../../data/estados.js';
import {
  diaNumeroYMD,
  diaSemanaYMD,
  fechaCalendario,
  fechaInput,
  fechaMedia,
  hora,
  hoyISO,
  mesCortoYMD,
} from '../../utils/formato.js';

const ESTADOS_ACTIVOS = ['apartada', 'confirmada', 'recordatorio_enviado'];

const PESTANAS = [
  { clave: 'medicas', etiqueta: 'Citas médicas', icono: Stethoscope },
  { clave: 'laboratorio', etiqueta: 'Laboratorio', icono: FlaskConical },
];

export default function MisCitas() {
  const { notificar } = useToast();
  const [pestana, setPestana] = useState('medicas');
  const {
    datos,
    cargando,
    error,
    recargar,
  } = useFetch('/citas/mias', { intervalo: 30000 });
  const {
    datos: citasLab,
    cargando: cargandoLab,
    error: errorLab,
    recargar: recargarLab,
  } = useFetch('/citas-laboratorio/mias', { intervalo: 30000 });
  const [cancelando, setCancelando] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const citas = datos ?? [];

  const { proximas, historial } = useMemo(() => {
    const ahora = Date.now();
    const esProxima = (cita) =>
      new Date(cita.fecha_hora).getTime() >= ahora && ESTADOS_ACTIVOS.includes(cita.estado);
    return {
      proximas: citas
        .filter(esProxima)
        .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora)),
      historial: citas
        .filter((cita) => !esProxima(cita))
        .sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora)),
    };
  }, [citas]);

  const { proximasLab, historialLab } = useMemo(() => {
    const hoy = hoyISO();
    const lista = citasLab ?? [];
    const esProxima = (cita) =>
      cita.estado === 'confirmada' && fechaInput(cita.fecha) >= hoy;
    return {
      proximasLab: lista
        .filter(esProxima)
        .sort((a, b) => fechaInput(a.fecha).localeCompare(fechaInput(b.fecha))),
      historialLab: lista
        .filter((cita) => !esProxima(cita))
        .sort((a, b) => fechaInput(b.fecha).localeCompare(fechaInput(a.fecha))),
    };
  }, [citasLab]);

  const confirmarCancelacion = async () => {
    if (!cancelando) return;
    setProcesando(true);
    try {
      await api(`/citas/${cancelando.id}/cancelar`, { method: 'POST' });
      notificar('Cita cancelada. El horario quedó disponible nuevamente.');
      setCancelando(null);
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Mi agenda</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
            Mis citas
          </h1>
          <p className="mt-1 text-sm text-tinta/60">
            Consulta tus próximas consultas, tus citas de laboratorio y el historial de
            atención en la unidad.
          </p>
        </div>
        {pestana === 'laboratorio' ? (
          <Link
            to="/paciente/solicitar-laboratorio"
            className="btn-primary self-start sm:self-auto"
          >
            <FlaskConical size={16} />
            Solicitar laboratorio
          </Link>
        ) : (
          <Link to="/paciente/solicitar-cita" className="btn-primary self-start sm:self-auto">
            <CalendarPlus size={16} />
            Solicitar cita
          </Link>
        )}
      </header>

      <div
        className="inline-flex rounded-2xl bg-linea/45 p-1 ring-1 ring-inset ring-linea"
        role="tablist"
        aria-label="Tipo de citas"
      >
        {PESTANAS.map((item) => {
          const Icono = item.icono;
          const activa = pestana === item.clave;
          return (
            <button
              key={item.clave}
              type="button"
              role="tab"
              aria-selected={activa}
              onClick={() => setPestana(item.clave)}
              className={`tab ${activa ? 'tab-activo' : ''}`}
            >
              <Icono size={15} />
              {item.etiqueta}
            </button>
          );
        })}
      </div>

      {pestana === 'medicas' && (
        <>
          {cargando && !datos && <Cargando filas={4} />}

          {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

          {datos && (
            <>
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-tinta">
                    Próximas consultas
                  </h2>
                  {proximas.length > 0 && (
                    <span className="dato-clinico rounded-full bg-papel px-2.5 py-0.5 text-[11px] font-medium text-tinta/60 ring-1 ring-linea">
                      {proximas.length}
                    </span>
                  )}
                </div>

                {proximas.length === 0 ? (
                  <div className="card">
                    <EmptyState
                      icono={CalendarDays}
                      titulo="No tienes citas próximas"
                      descripcion="Revisa los horarios disponibles y aparta tu próxima consulta cuando lo necesites."
                      accion={
                        <Link
                          to="/paciente/solicitar-cita"
                          className="btn-primary btn-sm"
                        >
                          <CalendarPlus size={14} />
                          Solicitar cita
                        </Link>
                      }
                      compacto
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {proximas.map((cita) => {
                      const config = configEstadoCita(cita.estado);
                      const ymd = fechaInput(cita.fecha_hora);
                      return (
                        <article
                          key={cita.id}
                          className="card overflow-hidden border-l-4 border-l-cat-consulta"
                        >
                          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div className="flex items-center gap-4 sm:w-48 sm:shrink-0">
                              <div className="w-16 shrink-0 rounded-2xl bg-papel py-2.5 text-center ring-1 ring-linea">
                                <p className="text-[10px] font-medium text-tinta/50">
                                  {diaSemanaYMD(ymd)}
                                </p>
                                <p className="mt-0.5 text-2xl font-semibold leading-none text-tinta">
                                  {diaNumeroYMD(ymd)}
                                </p>
                                <p className="mt-1 text-[10px] font-medium text-tinta/50">
                                  {mesCortoYMD(ymd)}
                                </p>
                              </div>
                              <div>
                                <p className="dato-clinico text-lg font-medium text-tinta">
                                  {hora(cita.fecha_hora)}
                                </p>
                                <p className="text-[11px] font-semibold text-tinta/50">
                                  {cita.duracion_minutos} min
                                </p>
                                <div className="mt-1.5">
                                  <Badge {...config} />
                                </div>
                              </div>
                            </div>

                            <div className="min-w-0 flex-1 sm:border-l sm:border-linea/70 sm:pl-5">
                              <p className="text-sm font-semibold text-tinta">
                                {cita.motivo_consulta || 'Consulta cardiológica'}
                              </p>
                              <p className="mt-1 flex items-center gap-1.5 text-xs text-tinta/60">
                                <Stethoscope
                                  size={13}
                                  className="shrink-0 text-carmesi/70"
                                />
                                {cita.medico?.nombre} · {cita.medico?.especialidad}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-tinta/60">
                                <MapPin size={13} className="shrink-0 text-carmesi/70" />
                                {cita.sede?.nombre || 'Sede Principal'}
                                {cita.sede?.direccion ? ` · ${cita.sede.direccion}` : ''}
                              </p>
                              {cita.estado === 'apartada' && (
                                <p className="mt-2 rounded-lg border-l-2 border-l-cat-laboratorio bg-papel px-3 py-2 text-[11px] leading-relaxed text-tinta/60">
                                  Tu horario está apartado. El equipo de la unidad confirmará
                                  la cita; puedes revisar el estado aquí.
                                </p>
                              )}
                            </div>

                            {ESTADOS_ACTIVOS.includes(cita.estado) && (
                              <div className="shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setCancelando(cita)}
                                  className="btn-danger btn-sm w-full sm:w-auto"
                                >
                                  <XCircle size={14} />
                                  Cancelar cita
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <History size={15} className="text-tinta/50" />
                  <h2 className="text-sm font-semibold text-tinta">
                    Historial de citas
                  </h2>
                  {historial.length > 0 && (
                    <span className="dato-clinico rounded-full bg-linea/50 px-2.5 py-0.5 text-[11px] font-medium text-tinta/60">
                      {historial.length}
                    </span>
                  )}
                </div>

                {historial.length === 0 ? (
                  <div className="card">
                    <EmptyState
                      icono={Clock3}
                      titulo="Sin historial todavía"
                      descripcion="Aquí verás tus consultas completadas, canceladas o no asistidas."
                      compacto
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {historial.map((cita) => {
                      const config = configEstadoCita(cita.estado);
                      return (
                        <article
                          key={cita.id}
                          className="card flex items-center gap-3 p-3.5 sm:p-4"
                        >
                          <div className="w-11 shrink-0 rounded-xl bg-papel py-2 text-center ring-1 ring-linea">
                            <p className="text-[9px] font-medium text-tinta/50">
                              {mesCortoYMD(fechaInput(cita.fecha_hora))}
                            </p>
                            <p className="mt-0.5 text-lg font-semibold leading-none text-tinta">
                              {diaNumeroYMD(fechaInput(cita.fecha_hora))}
                            </p>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-tinta">
                              {cita.motivo_consulta || 'Consulta cardiológica'}
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-tinta/50">
                              {fechaMedia(cita.fecha_hora)} · {hora(cita.fecha_hora)} ·{' '}
                              {cita.medico?.nombre}
                            </p>
                          </div>
                          <Badge {...config} className="shrink-0" />
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}

      {pestana === 'laboratorio' && (
        <>
          {cargandoLab && !citasLab && <Cargando filas={3} />}

          {errorLab && !citasLab && (
            <ErrorEstado error={errorLab} onReintentar={recargarLab} />
          )}

          {citasLab && (
            <>
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-tinta">
                    Próximas citas de laboratorio
                  </h2>
                  {proximasLab.length > 0 && (
                    <span className="dato-clinico rounded-full bg-papel px-2.5 py-0.5 text-[11px] font-medium text-tinta/60 ring-1 ring-linea">
                      {proximasLab.length}
                    </span>
                  )}
                </div>

                {proximasLab.length === 0 ? (
                  <div className="card">
                    <EmptyState
                      icono={FlaskConical}
                      titulo="No tienes citas de laboratorio próximas"
                      descripcion="Elige un día con cupo disponible y confirma tu cita de laboratorio al instante."
                      accion={
                        <Link
                          to="/paciente/solicitar-laboratorio"
                          className="btn-primary btn-sm"
                        >
                          <FlaskConical size={14} />
                          Solicitar cita de laboratorio
                        </Link>
                      }
                      compacto
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {proximasLab.map((cita) => {
                      const config = configEstadoCita(cita.estado);
                      const ymd = fechaInput(cita.fecha);
                      return (
                        <article
                          key={cita.id}
                          className="card overflow-hidden border-l-4 border-l-cat-laboratorio"
                        >
                          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div className="flex items-center gap-4 sm:w-48 sm:shrink-0">
                              <div className="w-16 shrink-0 rounded-2xl bg-papel py-2.5 text-center ring-1 ring-linea">
                                <p className="text-[10px] font-medium text-tinta/50">
                                  {diaSemanaYMD(ymd)}
                                </p>
                                <p className="mt-0.5 text-2xl font-semibold leading-none text-tinta">
                                  {diaNumeroYMD(ymd)}
                                </p>
                                <p className="mt-1 text-[10px] font-medium text-tinta/50">
                                  {mesCortoYMD(ymd)}
                                </p>
                              </div>
                              <Badge {...config} />
                            </div>

                            <div className="min-w-0 flex-1 sm:border-l sm:border-linea/70 sm:pl-5">
                              <p className="text-sm font-semibold text-tinta">
                                Cita de laboratorio
                              </p>
                              <p className="mt-0.5 text-xs font-semibold text-tinta/60">
                                {fechaCalendario(ymd)}
                              </p>
                              <p className="mt-1 flex items-center gap-1.5 text-xs text-tinta/60">
                                <MapPin size={13} className="shrink-0 text-carmesi/70" />
                                Sede principal · Laboratorio clínico
                              </p>
                              <p className="mt-2 rounded-lg border-l-2 border-l-cat-laboratorio bg-papel px-3 py-2 text-[11px] leading-relaxed text-tinta/60">
                                Tu cita quedó confirmada automáticamente. Preséntate en la sede
                                el día indicado.
                              </p>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <History size={15} className="text-tinta/50" />
                  <h2 className="text-sm font-semibold text-tinta">
                    Historial de laboratorio
                  </h2>
                  {historialLab.length > 0 && (
                    <span className="dato-clinico rounded-full bg-linea/50 px-2.5 py-0.5 text-[11px] font-medium text-tinta/60">
                      {historialLab.length}
                    </span>
                  )}
                </div>

                {historialLab.length === 0 ? (
                  <div className="card">
                    <EmptyState
                      icono={Clock3}
                      titulo="Sin historial de laboratorio"
                      descripcion="Aquí verás tus citas de laboratorio completadas, canceladas o no asistidas."
                      compacto
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {historialLab.map((cita) => {
                      const config = configEstadoCita(cita.estado);
                      const ymd = fechaInput(cita.fecha);
                      return (
                        <article
                          key={cita.id}
                          className="card flex items-center gap-3 p-3.5 sm:p-4"
                        >
                          <div className="w-11 shrink-0 rounded-xl bg-papel py-2 text-center ring-1 ring-linea">
                            <p className="text-[9px] font-medium text-tinta/50">
                              {mesCortoYMD(ymd)}
                            </p>
                            <p className="mt-0.5 text-lg font-semibold leading-none text-tinta">
                              {diaNumeroYMD(ymd)}
                            </p>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-tinta">
                              Cita de laboratorio
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-tinta/50">
                              {fechaMedia(ymd)} · Laboratorio clínico
                            </p>
                          </div>
                          <Badge {...config} className="shrink-0" />
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}

      <Modal
        abierto={Boolean(cancelando)}
        onCerrar={() => {
          if (!procesando) setCancelando(null);
        }}
        titulo="Cancelar cita"
        descripcion={
          cancelando
            ? `${fechaCalendario(fechaInput(cancelando.fecha_hora))} a las ${hora(
 cancelando.fecha_hora
 )} · ${cancelando.medico?.nombre}`
            : ''
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-papel px-4 py-3 text-xs leading-relaxed text-tinta/65 ring-1 ring-inset ring-linea">
            Si cancelas, el horario quedará disponible para otros pacientes. Si necesitas
            reprogramar, podrás solicitar una nueva cita cuando lo desees.
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setCancelando(null)}
              className="btn-secondary"
              disabled={procesando}
            >
              Mantener cita
            </button>
            <button
              type="button"
              onClick={confirmarCancelacion}
              className="btn-danger"
              disabled={procesando}
            >
              {procesando ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <XCircle size={16} />
              )}
              {procesando ? 'Cancelando…' : 'Sí, cancelar cita'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
