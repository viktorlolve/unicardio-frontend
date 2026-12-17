import { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  CalendarDays,
  CalendarOff,
  Clock3,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import SelectorHorarioSemanal from '../../components/SelectorHorarioSemanal.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { configEstadoCita } from '../../data/estados.js';
import {
  fechaCalendario,
  fechaInput,
  fechaMedia,
  hora,
} from '../../utils/formato.js';

export default function AgendaConfiguracion() {
  const { usuario, esStaff } = useAuth();
  const { notificar } = useToast();

  const puedeElegirMedico = esStaff || usuario?.es_admin === true;
  const { datos: medicos } = useFetch('/medicos', {
    activo: puedeElegirMedico,
  });
  const [medicoId, setMedicoId] = useState('');

  useEffect(() => {
    if (!puedeElegirMedico) return;
    if (!medicoId && medicos?.length) setMedicoId(medicos[0].id);
  }, [puedeElegirMedico, medicos, medicoId]);

  const listo = !puedeElegirMedico || Boolean(medicoId);
  const query =
    puedeElegirMedico && medicoId
      ? `?medico_id=${encodeURIComponent(medicoId)}`
      : '';

  const {
    datos: plantillaDatos,
    cargando: cargandoPlantilla,
    error: errorPlantilla,
    recargar: recargarPlantilla,
  } = useFetch(`/disponibilidad${query}`, { activo: listo });
  const {
    datos: bloqueosDatos,
    cargando: cargandoBloqueos,
    error: errorBloqueos,
    recargar: recargarBloqueos,
  } = useFetch(`/agenda-bloqueos${query}`, { activo: listo });

  const [bloques, setBloques] = useState([]);
  const [necesitaRegenerar, setNecesitaRegenerar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [regenerando, setRegenerando] = useState(false);

  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [motivo, setMotivo] = useState('');
  const [creandoBloqueo, setCreandoBloqueo] = useState(false);
  const [eliminandoBloqueoId, setEliminandoBloqueoId] = useState('');

  const [modalBloqueo, setModalBloqueo] = useState(null);
  const [cuposDisponibles, setCuposDisponibles] = useState([]);
  const [reagendandoId, setReagendandoId] = useState(null);
  const [reagendarFecha, setReagendarFecha] = useState('');
  const [reagendarSlotId, setReagendarSlotId] = useState('');
  const [ocupadoCitaId, setOcupadoCitaId] = useState('');

  useEffect(() => {
    setBloques(Array.isArray(plantillaDatos) ? plantillaDatos : []);
  }, [plantillaDatos]);

  useEffect(() => {
    setBloques([]);
    setNecesitaRegenerar(false);
  }, [medicoId]);

  const bloqueoModalId = modalBloqueo?.bloqueo?.id ?? null;
  const medicoModalId = modalBloqueo?.bloqueo?.medico_id ?? null;

  useEffect(() => {
    if (!bloqueoModalId || !medicoModalId) {
      setCuposDisponibles([]);
      return undefined;
    }
    let cancelado = false;
    api(
      `/citas/disponibles?medico_id=${encodeURIComponent(medicoModalId)}&limite=500`
    )
      .then((datos) => {
        if (!cancelado) setCuposDisponibles(Array.isArray(datos) ? datos : []);
      })
      .catch(() => {
        if (!cancelado) setCuposDisponibles([]);
      });
    return () => {
      cancelado = true;
    };
  }, [bloqueoModalId, medicoModalId]);

  const cuposValidos = useMemo(() => {
    if (!modalBloqueo) return [];
    const { fecha_inicio: inicio, fecha_fin: fin } = modalBloqueo.bloqueo;
    const ahora = Date.now();
    return cuposDisponibles
      .filter((cita) => {
        const dia = fechaInput(cita.fecha_hora);
        if (!dia) return false;
        if (dia >= inicio && dia <= fin) return false;
        return new Date(cita.fecha_hora).getTime() > ahora;
      })
      .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora));
  }, [cuposDisponibles, modalBloqueo]);

  const fechasCupos = useMemo(
    () =>
      [...new Set(cuposValidos.map((cita) => fechaInput(cita.fecha_hora)))].sort(),
    [cuposValidos]
  );
  const fechaCupoActiva = fechasCupos.includes(reagendarFecha)
    ? reagendarFecha
    : fechasCupos[0] ?? '';
  const slotsFecha = cuposValidos.filter(
    (cita) => fechaInput(cita.fecha_hora) === fechaCupoActiva
  );
  const slotActivo =
    slotsFecha.find((cita) => cita.id === reagendarSlotId) ??
    slotsFecha[0] ??
    null;

  const guardarPlantilla = async () => {
    for (const bloque of bloques) {
      if (
        !bloque.hora_inicio ||
        !bloque.hora_fin ||
        bloque.hora_fin <= bloque.hora_inicio
      ) {
        notificar(
          'Revisa los horarios: la hora de fin debe ser mayor que la hora de inicio.',
          'error'
        );
        return;
      }
    }
    setGuardando(true);
    try {
      const body = {
        bloques: bloques.map((bloque) => ({
          dia_semana: Number(bloque.dia_semana),
          hora_inicio: bloque.hora_inicio,
          hora_fin: bloque.hora_fin,
          duracion_slot_minutos: Number(bloque.duracion_slot_minutos) || 30,
          ...(bloque.sede_id ? { sede_id: bloque.sede_id } : {}),
        })),
      };
      if (puedeElegirMedico && medicoId) body.medico_id = medicoId;
      const respuesta = await api('/disponibilidad', { method: 'PUT', body });
      setBloques(Array.isArray(respuesta) ? respuesta : []);
      setNecesitaRegenerar(true);
      notificar('Plantilla semanal guardada.');
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const regenerarCupos = async () => {
    setRegenerando(true);
    try {
      const body = puedeElegirMedico && medicoId ? { medico_id: medicoId } : {};
      const respuesta = await api('/disponibilidad/regenerar', {
        method: 'POST',
        body,
      });
      notificar(
        respuesta?.mensaje ||
          `Se generaron ${respuesta?.creados ?? 0} cupo(s) nuevo(s).`
      );
      setNecesitaRegenerar(false);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setRegenerando(false);
    }
  };

  const crearBloqueo = async (evento) => {
    evento.preventDefault();
    if (!fechaInicio || !fechaFin) {
      notificar('Indica la fecha de inicio y la fecha de fin del bloqueo.', 'error');
      return;
    }
    if (fechaFin < fechaInicio) {
      notificar(
        'La fecha de fin debe ser igual o posterior a la fecha de inicio.',
        'error'
      );
      return;
    }
    setCreandoBloqueo(true);
    try {
      const body = {
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        motivo: motivo.trim() || undefined,
      };
      if (puedeElegirMedico && medicoId) body.medico_id = medicoId;
      const respuesta = await api('/agenda-bloqueos', {
        method: 'POST',
        body,
      });
      setFechaInicio('');
      setFechaFin('');
      setMotivo('');
      setNecesitaRegenerar(true);
      await recargarBloqueos(true);
      notificar('Bloqueo creado.');
      if (respuesta?.citas_afectadas?.length) {
        setReagendandoId(null);
        setReagendarFecha('');
        setReagendarSlotId('');
        setModalBloqueo({
          bloqueo: respuesta.bloqueo,
          citas: respuesta.citas_afectadas,
        });
      }
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setCreandoBloqueo(false);
    }
  };

  const eliminarBloqueo = async (bloqueo) => {
    setEliminandoBloqueoId(bloqueo.id);
    try {
      await api(`/agenda-bloqueos/${bloqueo.id}`, { method: 'DELETE' });
      notificar('Bloqueo eliminado.');
      setNecesitaRegenerar(true);
      recargarBloqueos(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setEliminandoBloqueoId('');
    }
  };

  const cerrarModalBloqueo = () => {
    setModalBloqueo(null);
    setReagendandoId(null);
    setReagendarFecha('');
    setReagendarSlotId('');
  };

  const reagendarCita = async (cita) => {
    if (!slotActivo) return;
    setOcupadoCitaId(cita.id);
    try {
      await api(`/citas/${cita.id}/reagendar`, {
        method: 'POST',
        body: { nueva_fecha_hora: slotActivo.fecha_hora },
      });
      notificar('Cita reagendada. El paciente fue notificado.');
      setCuposDisponibles((actual) =>
        actual.filter((cupo) => cupo.id !== slotActivo.id)
      );
      setModalBloqueo((actual) =>
        actual
          ? {
              ...actual,
              citas: actual.citas.filter((item) => item.id !== cita.id),
            }
          : actual
      );
      setReagendandoId(null);
      setReagendarSlotId('');
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setOcupadoCitaId('');
    }
  };

  const cancelarCitaAfectada = async (cita) => {
    const motivoBloqueo = modalBloqueo?.bloqueo?.motivo;
    setOcupadoCitaId(cita.id);
    try {
      await api(`/citas/${cita.id}/cancelar`, {
        method: 'POST',
        body: {
          motivo: `Cancelada por bloqueo de agenda${
            motivoBloqueo ? `: ${motivoBloqueo}` : ''
          }`,
        },
      });
      notificar('Cita cancelada. El paciente fue notificado.');
      setModalBloqueo((actual) =>
        actual
          ? {
              ...actual,
              citas: actual.citas.filter((item) => item.id !== cita.id),
            }
          : actual
      );
      if (reagendandoId === cita.id) setReagendandoId(null);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setOcupadoCitaId('');
    }
  };

  const bloqueos = bloqueosDatos ?? [];

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Configuración</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Agenda y disponibilidad
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta/60">
          Defina la plantilla semanal del médico y los bloqueos puntuales. Los cupos
          disponibles se generan para los próximos 60 días según esta configuración.
        </p>
      </header>

      {puedeElegirMedico && (
        <section className="card p-4 sm:p-5">
          <label className="label" htmlFor="agenda-medico">
            Médico
          </label>
          <select
            id="agenda-medico"
            value={medicoId}
            onChange={(evento) => setMedicoId(evento.target.value)}
            className="input sm:max-w-sm"
            disabled={!medicos?.length}
          >
            {(medicos ?? []).map((medico) => (
              <option key={medico.id} value={medico.id}>
                {medico.nombre}
              </option>
            ))}
          </select>
        </section>
      )}

      {necesitaRegenerar && (
        <section className="card flex flex-col gap-3 border-l-4 border-l-cat-consulta p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm font-semibold text-tinta">
              Los cambios aún no se reflejan en los cupos publicados
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-tinta/60">
              Regenerar cupos futuros elimina solo los cupos disponibles desde hoy y los
              vuelve a crear. Nunca borra citas apartadas, confirmadas o completadas.
            </p>
          </div>
          <button
            type="button"
            onClick={regenerarCupos}
            disabled={regenerando}
            className="btn-primary shrink-0 self-start sm:self-auto"
          >
            {regenerando ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <RefreshCw size={16} />
            )}
            {regenerando ? 'Regenerando…' : 'Regenerar cupos futuros'}
          </button>
        </section>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="card p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                <CalendarDays size={16} className="text-carmesi" />
                Plantilla semanal
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-tinta/55">
                Abra los días de atención y defina uno o varios tramos horarios por día.
              </p>
            </div>
            <button
              type="button"
              onClick={guardarPlantilla}
              disabled={guardando || cargandoPlantilla || !listo}
              className="btn-primary btn-sm"
            >
              {guardando ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              {guardando ? 'Guardando…' : 'Guardar plantilla'}
            </button>
          </div>

          <div className="mt-4">
            {cargandoPlantilla && !plantillaDatos && <Cargando filas={4} />}
            {errorPlantilla && !plantillaDatos && (
              <ErrorEstado
                error={errorPlantilla}
                onReintentar={() => recargarPlantilla()}
              />
            )}
            {listo && (!errorPlantilla || plantillaDatos) && (
              <SelectorHorarioSemanal valor={bloques} onChange={setBloques} />
            )}
          </div>
        </section>

        <div className="space-y-5">
          <section className="card p-4 sm:p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
              <CalendarOff size={16} className="text-carmesi" />
              Bloqueos puntuales
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-tinta/55">
              Vacaciones o ausencias. Un bloqueo no cancela citas existentes: solo impide
              generar cupos nuevos en ese rango.
            </p>

            <form onSubmit={crearBloqueo} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="bloqueo-inicio">
                    Desde
                  </label>
                  <input
                    id="bloqueo-inicio"
                    type="date"
                    value={fechaInicio}
                    onChange={(evento) => setFechaInicio(evento.target.value)}
                    className="input py-2"
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="bloqueo-fin">
                    Hasta
                  </label>
                  <input
                    id="bloqueo-fin"
                    type="date"
                    value={fechaFin}
                    min={fechaInicio || undefined}
                    onChange={(evento) => setFechaFin(evento.target.value)}
                    className="input py-2"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="bloqueo-motivo">
                  Motivo (opcional)
                </label>
                <input
                  id="bloqueo-motivo"
                  className="input py-2"
                  placeholder="Ej. Vacaciones, congreso…"
                  maxLength={300}
                  value={motivo}
                  onChange={(evento) => setMotivo(evento.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={creandoBloqueo || !listo}
                className="btn-secondary btn-sm w-full"
              >
                {creandoBloqueo ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Plus size={14} />
                )}
                {creandoBloqueo ? 'Creando bloqueo…' : 'Agregar bloqueo'}
              </button>
            </form>
          </section>

          <section className="card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-tinta">
                Bloqueos registrados
              </h2>
              <span className="dato-clinico rounded-full bg-papel px-2 py-0.5 text-[11px] font-medium text-tinta/55 ring-1 ring-linea">
                {bloqueos.length}
              </span>
            </div>

            {cargandoBloqueos && !bloqueosDatos && (
              <div className="mt-3 space-y-2">
                <div className="skeleton h-14 w-full rounded-xl" />
                <div className="skeleton h-14 w-full rounded-xl" />
              </div>
            )}
            {errorBloqueos && !bloqueosDatos && (
              <div className="mt-3">
                <ErrorEstado
                  error={errorBloqueos}
                  onReintentar={() => recargarBloqueos()}
                />
              </div>
            )}
            {bloqueosDatos && bloqueos.length === 0 && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-dashed border-linea px-3 py-4 text-xs leading-relaxed text-tinta/50">
                <Ban size={14} className="mt-0.5 shrink-0" />
                No hay bloqueos puntuales registrados.
              </p>
            )}
            {bloqueos.length > 0 && (
              <ul className="mt-3 space-y-2">
                {bloqueos.map((bloqueo) => (
                  <li
                    key={bloqueo.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-linea bg-white px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-tinta">
                        <Clock3 size={12} className="text-tinta/40" />
                        {fechaMedia(bloqueo.fecha_inicio)}
                        {bloqueo.fecha_fin !== bloqueo.fecha_inicio
                          ? ` – ${fechaMedia(bloqueo.fecha_fin)}`
                          : ''}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-tinta/55">
                        {bloqueo.motivo || 'Sin motivo indicado'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => eliminarBloqueo(bloqueo)}
                      disabled={eliminandoBloqueoId === bloqueo.id}
                      className="btn-icon h-8 w-8 shrink-0 border border-linea text-tinta/50 hover:border-carmesi/30 hover:text-carmesi"
                      title="Eliminar bloqueo"
                      aria-label="Eliminar bloqueo"
                    >
                      {eliminandoBloqueoId === bloqueo.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <Modal
        abierto={Boolean(modalBloqueo)}
        onCerrar={cerrarModalBloqueo}
        titulo={
          modalBloqueo
            ? modalBloqueo.citas.length > 0
              ? `Este bloqueo afecta ${modalBloqueo.citas.length} cita(s) ya agendada(s)`
              : 'Citas afectadas resueltas'
            : ''
        }
        descripcion={
          modalBloqueo
            ? `Bloqueo del ${fechaCalendario(modalBloqueo.bloqueo.fecha_inicio)} al ${fechaCalendario(modalBloqueo.bloqueo.fecha_fin)}. El bloqueo ya quedó creado; nada se mueve ni se cancela automáticamente.`
            : ''
        }
        ancho="max-w-2xl"
        pie={
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] leading-relaxed text-tinta/55">
              Si cierra esta ventana sin resolver una cita, quedará tal como está.
            </p>
            <button
              type="button"
              onClick={cerrarModalBloqueo}
              className="btn-secondary btn-sm shrink-0"
            >
              Cerrar
            </button>
          </div>
        }
      >
        {modalBloqueo && (
          <div className="space-y-3">
            {modalBloqueo.citas.length === 0 && (
              <p className="rounded-xl bg-papel px-4 py-5 text-center text-sm text-tinta/60 ring-1 ring-inset ring-linea">
                No quedan citas pendientes por resolver para este bloqueo.
              </p>
            )}

            {modalBloqueo.citas.map((cita) => {
              const config = configEstadoCita(cita.estado);
              const ocupado = ocupadoCitaId === cita.id;
              const reacting = reagendandoId === cita.id;
              return (
                <article
                  key={cita.id}
                  className="rounded-2xl border border-linea bg-white p-3.5 sm:p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-tinta">
                        {cita.paciente?.nombre || 'Paciente'}
                      </p>
                      <p className="mt-0.5 text-xs text-tinta/60">
                        {fechaCalendario(fechaInput(cita.fecha_hora))} ·{' '}
                        <span className="dato-clinico">{hora(cita.fecha_hora)}</span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge {...config} />
                        {cita.motivo_consulta && (
                          <span className="text-[11px] text-tinta/50">
                            {cita.motivo_consulta}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReagendandoId(reacting ? null : cita.id);
                          setReagendarFecha('');
                          setReagendarSlotId('');
                        }}
                        disabled={ocupado}
                        className="btn-secondary btn-sm"
                      >
                        {reacting ? 'Ocultar selector' : 'Reagendar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => cancelarCitaAfectada(cita)}
                        disabled={ocupado}
                        className="btn-danger btn-sm"
                      >
                        {ocupado && !reacting ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : null}
                        Cancelar cita
                      </button>
                    </div>
                  </div>

                  {reacting && (
                    <div className="mt-3 rounded-xl bg-papel p-3 ring-1 ring-inset ring-linea">
                      {fechasCupos.length === 0 ? (
                        <p className="text-xs leading-relaxed text-tinta/55">
                          No hay cupos disponibles de este médico fuera del rango
                          bloqueado. Puede cancelar la cita o cerrar y resolverla más
                          adelante.
                        </p>
                      ) : (
                        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-semibold text-tinta/55">
                              Nueva fecha
                            </span>
                            <select
                              value={fechaCupoActiva}
                              onChange={(evento) => {
                                setReagendarFecha(evento.target.value);
                                setReagendarSlotId('');
                              }}
                              className="input py-2"
                            >
                              {fechasCupos.map((dia) => (
                                <option key={dia} value={dia}>
                                  {fechaCalendario(dia)}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-semibold text-tinta/55">
                              Nueva hora
                            </span>
                            <select
                              value={slotActivo?.id ?? ''}
                              onChange={(evento) =>
                                setReagendarSlotId(evento.target.value)
                              }
                              className="input py-2"
                            >
                              {slotsFecha.map((cupo) => (
                                <option key={cupo.id} value={cupo.id}>
                                  {hora(cupo.fecha_hora)}
                                </option>
                              ))}
                            </select>
                          </label>
                          <button
                            type="button"
                            onClick={() => reagendarCita(cita)}
                            disabled={ocupado || !slotActivo}
                            className="btn-primary btn-sm"
                          >
                            {ocupado ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : null}
                            Confirmar reagenda
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
