import { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  CalendarDays,
  CalendarOff,
  CheckCircle2,
  Clock3,
  FlaskConical,
  Info,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { configEstadoCita } from '../../data/estados.js';
import {
  fechaCalendario,
  fechaInput,
  fechaMedia,
  hoyISO,
} from '../../utils/formato.js';

/** 0 = domingo, 1 = lunes … 6 = sábado (mismo orden que Date.getDay()). */
const DIAS_SEMANA = [
  { dia: 1, etiqueta: 'Lun', nombre: 'lunes' },
  { dia: 2, etiqueta: 'Mar', nombre: 'martes' },
  { dia: 3, etiqueta: 'Mié', nombre: 'miércoles' },
  { dia: 4, etiqueta: 'Jue', nombre: 'jueves' },
  { dia: 5, etiqueta: 'Vie', nombre: 'viernes' },
  { dia: 6, etiqueta: 'Sáb', nombre: 'sábado' },
  { dia: 0, etiqueta: 'Dom', nombre: 'domingo' },
];

const DIAS_DEFECTO = [1, 2, 3, 4, 5, 6];

function normalizarDias(dias) {
  if (!Array.isArray(dias)) return [...DIAS_DEFECTO];
  const validos = [
    ...new Set(
      dias
        .map((dia) => Number(dia))
        .filter((dia) => Number.isInteger(dia) && dia >= 0 && dia <= 6)
    ),
  ];
  return validos.length ? validos.sort((a, b) => a - b) : [...DIAS_DEFECTO];
}

function claveDias(dias) {
  return normalizarDias(dias).join(',');
}

function textoDias(dias) {
  const activos = DIAS_SEMANA.filter((item) => dias.includes(item.dia));
  if (activos.length === 7) return 'todos los días';
  if (activos.length === 6 && !dias.includes(0)) return 'lunes a sábado';
  return activos.map((item) => item.nombre).join(', ');
}

function desplazarMes(mes, delta) {
  const [anio, numero] = mes.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, numero - 1 + delta, 1));
  return `${fecha.getUTCFullYear()}-${String(fecha.getUTCMonth() + 1).padStart(2, '0')}`;
}

function motivoCierreTexto(motivo) {
  return motivo === 'bloqueado' ? 'Bloqueado' : 'Día no laborable';
}

export default function AgendaConfiguracionLaboratorio() {
  const { notificar } = useToast();
  const {
    datos,
    cargando,
    error,
    recargar,
    setDatos,
  } = useFetch('/citas-laboratorio/configuracion');
  const {
    datos: bloqueosDatos,
    cargando: cargandoBloqueos,
    error: errorBloqueos,
    recargar: recargarBloqueos,
  } = useFetch('/citas-laboratorio/bloqueos');

  const [cupo, setCupo] = useState('');
  const [dias, setDias] = useState([...DIAS_DEFECTO]);
  const [guardando, setGuardando] = useState(false);

  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [motivo, setMotivo] = useState('');
  const [creandoBloqueo, setCreandoBloqueo] = useState(false);
  const [eliminandoBloqueoId, setEliminandoBloqueoId] = useState('');

  const [modalBloqueo, setModalBloqueo] = useState(null);
  const [cuposDisponibles, setCuposDisponibles] = useState([]);
  const [cargandoCupos, setCargandoCupos] = useState(false);
  const [reagendandoId, setReagendandoId] = useState(null);
  const [reagendarFecha, setReagendarFecha] = useState('');
  const [ocupadoCitaId, setOcupadoCitaId] = useState('');

  useEffect(() => {
    if (!datos) return;
    setCupo(String(datos.cupo_maximo_diario ?? ''));
    setDias(normalizarDias(datos.dias_atencion ?? DIAS_DEFECTO));
  }, [datos]);

  const cupoVigente = datos?.cupo_maximo_diario ?? null;
  const cupoPermitido = datos?.cupo_maximo_permitido ?? 500;
  const cupoNumerico = Number(cupo);
  const cupoValido =
    cupo !== '' &&
    Number.isInteger(cupoNumerico) &&
    cupoNumerico >= 0 &&
    cupoNumerico <= cupoPermitido;
  const diasVigentes = datos
    ? normalizarDias(datos.dias_atencion ?? DIAS_DEFECTO)
    : [...DIAS_DEFECTO];
  const hayDias = dias.length > 0;
  const sinCambios =
    datos !== null &&
    cupoNumerico === cupoVigente &&
    claveDias(dias) === claveDias(diasVigentes);

  const alternarDia = (dia) => {
    setDias((actual) =>
      actual.includes(dia)
        ? normalizarDias(actual.filter((item) => item !== dia))
        : normalizarDias([...actual, dia])
    );
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    if (!cupoValido) {
      notificar(
        `El cupo debe ser un número entero entre 0 y ${cupoPermitido}.`,
        'error'
      );
      return;
    }
    if (!hayDias) {
      notificar('Selecciona al menos un día de atención.', 'error');
      return;
    }
    if (sinCambios) return;
    setGuardando(true);
    try {
      const respuesta = await api('/citas-laboratorio/configuracion', {
        method: 'PUT',
        body: {
          cupo_maximo_diario: cupoNumerico,
          dias_atencion: dias,
        },
      });
      setDatos(respuesta);
      notificar('Configuración de laboratorio actualizada.');
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setGuardando(false);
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
      const respuesta = await api('/citas-laboratorio/bloqueos', {
        method: 'POST',
        body: {
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
          motivo: motivo.trim() || undefined,
        },
      });
      setFechaInicio('');
      setFechaFin('');
      setMotivo('');
      await recargarBloqueos(true);
      recargar(true);
      notificar('Bloqueo de laboratorio creado.');
      if (respuesta?.citas_afectadas?.length) {
        setReagendandoId(null);
        setReagendarFecha('');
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
      await api(`/citas-laboratorio/bloqueos/${bloqueo.id}`, { method: 'DELETE' });
      notificar('Bloqueo eliminado.');
      await recargarBloqueos(true);
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setEliminandoBloqueoId('');
    }
  };

  const bloqueoModalId = modalBloqueo?.bloqueo?.id ?? null;

  useEffect(() => {
    if (!bloqueoModalId) {
      setCuposDisponibles([]);
      setCargandoCupos(false);
      return undefined;
    }
    let cancelado = false;
    setCargandoCupos(true);
    const mesActual = hoyISO().slice(0, 7);
    const meses = [0, 1, 2, 3].map((delta) => desplazarMes(mesActual, delta));
    Promise.all(
      meses.map((mes) =>
        api(`/citas-laboratorio/disponibilidad?mes=${mes}&detalle=1`).catch(
          () => []
        )
      )
    )
      .then((resultados) => {
        if (cancelado) return;
        setCuposDisponibles(
          resultados.flatMap((lista) => (Array.isArray(lista) ? lista : []))
        );
      })
      .finally(() => {
        if (!cancelado) setCargandoCupos(false);
      });
    return () => {
      cancelado = true;
    };
  }, [bloqueoModalId]);

  const cuposValidos = useMemo(() => {
    if (!modalBloqueo) return [];
    const { fecha_inicio: inicio, fecha_fin: fin } = modalBloqueo.bloqueo ?? {};
    const hoy = hoyISO();
    return cuposDisponibles
      .filter((dia) => {
        if (!dia?.fecha) return false;
        if (dia.fecha < hoy) return false;
        if (dia.habilitado === false) return false;
        if ((dia.cupos_restantes ?? 0) <= 0) return false;
        if (inicio && fin && dia.fecha >= inicio && dia.fecha <= fin) return false;
        return true;
      })
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
  }, [cuposDisponibles, modalBloqueo]);

  const fechasCupos = useMemo(
    () => [...new Set(cuposValidos.map((dia) => dia.fecha))],
    [cuposValidos]
  );
  const fechaCupoActiva = fechasCupos.includes(reagendarFecha)
    ? reagendarFecha
    : fechasCupos[0] ?? '';
  const diaCupoActivo =
    cuposValidos.find((dia) => dia.fecha === fechaCupoActiva) ?? null;

  const cerrarModalBloqueo = () => {
    setModalBloqueo(null);
    setReagendandoId(null);
    setReagendarFecha('');
  };

  const reagendarCita = async (cita) => {
    if (!fechaCupoActiva) return;
    setOcupadoCitaId(cita.id);
    try {
      await api(`/citas-laboratorio/${cita.id}/reagendar`, {
        method: 'POST',
        body: { fecha: fechaCupoActiva },
      });
      notificar('Cita reagendada. El paciente fue notificado.');
      setCuposDisponibles((actual) =>
        actual.map((dia) =>
          dia.fecha === fechaCupoActiva
            ? {
                ...dia,
                cupos_restantes: Math.max(0, (dia.cupos_restantes ?? 0) - 1),
              }
            : dia
        )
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
      setReagendarFecha('');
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
      await api(`/citas-laboratorio/${cita.id}/cancelar`, {
        method: 'POST',
        body: {
          motivo: `Cancelada por bloqueo de laboratorio${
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
      <p className="max-w-3xl text-sm text-tinta/60">
        Defina los días y el cupo diario de atención del laboratorio clínico, además de
        los bloqueos puntuales. El calendario de disponibilidad de los pacientes se
        actualiza de inmediato al guardar.
      </p>

      {cargando && !datos && <Cargando filas={3} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-5">
            <section className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                    <FlaskConical size={16} className="text-cat-laboratorio" />
                    Días de atención y cupo diario
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-tinta/55">
                    Elija los días de la semana en que el laboratorio atiende y cuántos
                    pacientes pueden agendarse por día. Por defecto se atiende de lunes a
                    sábado.
                  </p>
                </div>
                <span className="chip shrink-0 bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20">
                  Vigente: <span className="dato-clinico">{cupoVigente}</span> por día
                </span>
              </div>

              <form onSubmit={guardar} className="mt-5 space-y-5">
                <div>
                  <p className="label">Días de atención</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Días de atención">
                    {DIAS_SEMANA.map((item) => {
                      const activo = dias.includes(item.dia);
                      return (
                        <button
                          key={item.dia}
                          type="button"
                          onClick={() => alternarDia(item.dia)}
                          disabled={guardando}
                          aria-pressed={activo}
                          aria-label={item.nombre}
                          className={`min-w-[52px] rounded-xl border px-3 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-carmesi/20 ${
                            activo
                              ? 'border-cat-laboratorio/40 bg-cat-laboratorio-bg text-cat-laboratorio'
                              : 'border-linea bg-white text-tinta/45 hover:border-cat-laboratorio/30 hover:text-tinta/70'
                          }`}
                        >
                          {item.etiqueta}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-tinta/50">
                    {hayDias
                      ? `Atención: ${textoDias(dias)}. Debe quedar al menos un día activo.`
                      : 'Seleccione al menos un día de atención.'}
                  </p>
                </div>

                <div className="max-w-xs">
                  <label className="label" htmlFor="cupo-laboratorio">
                    Pacientes por día
                  </label>
                  <input
                    id="cupo-laboratorio"
                    type="number"
                    min="0"
                    max={cupoPermitido}
                    step="1"
                    inputMode="numeric"
                    value={cupo}
                    onChange={(evento) => setCupo(evento.target.value)}
                    className="input dato-clinico text-lg"
                    disabled={guardando}
                    required
                  />
                  <p className="mt-1.5 text-[11px] leading-relaxed text-tinta/50">
                    Entre 0 y {cupoPermitido}. Use 0 para cerrar nuevas reservas de
                    laboratorio.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={guardando || !cupoValido || !hayDias || sinCambios}
                    className="btn-primary btn-sm"
                  >
                    {guardando ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Save size={14} />
                    )}
                    {guardando ? 'Guardando…' : 'Guardar configuración'}
                  </button>
                  {!sinCambios && cupoVigente !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setCupo(String(cupoVigente));
                        setDias([...diasVigentes]);
                      }}
                      disabled={guardando}
                      className="btn-secondary btn-sm"
                    >
                      Descartar cambios
                    </button>
                  )}
                </div>
              </form>

              <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-papel px-4 py-3 text-xs leading-relaxed text-tinta/60 ring-1 ring-inset ring-linea">
                <Info size={15} className="mt-0.5 shrink-0 text-carmesi" />
                <p>
                  El cupo y los días se validan cuando el paciente solicita o reagenda una
                  cita. Cambiar esta configuración o crear un bloqueo no cancela citas ya
                  confirmadas: solo impide nuevas reservas y avisa para resolverlas
                  manualmente.
                </p>
              </div>
            </section>

            <section className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                    <CalendarDays size={16} className="text-carmesi" />
                    Resumen de hoy
                  </h2>
                  <p className="mt-0.5 text-[11px] text-tinta/50">
                    {fechaCalendario(datos.fecha_hoy)}
                  </p>
                </div>
                {datos.hoy_habilitado === false && (
                  <span className="chip shrink-0 bg-linea/60 text-tinta/65 ring-linea">
                    {motivoCierreTexto(datos.hoy_motivo_cierre)}
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:max-w-md">
                <div className="rounded-xl bg-papel px-3.5 py-3 ring-1 ring-inset ring-linea">
                  <p className="text-[11px] font-medium text-tinta/55">Citas activas</p>
                  <p className="dato-clinico mt-1 text-2xl font-medium text-tinta">
                    {datos.citas_activas_hoy}
                  </p>
                </div>
                <div className="rounded-xl bg-papel px-3.5 py-3 ring-1 ring-inset ring-linea">
                  <p className="text-[11px] font-medium text-tinta/55">
                    Cupos restantes
                  </p>
                  <p className="dato-clinico mt-1 text-2xl font-medium text-carmesi">
                    {datos.cupos_restantes_hoy}
                  </p>
                </div>
              </div>

              {(() => {
                const base = Math.max(datos.cupo_maximo_diario, 1);
                const ocupacion = Math.min(
                  100,
                  Math.round((datos.citas_activas_hoy / base) * 100)
                );
                return (
                  <div className="mt-4 sm:max-w-md">
                    <div className="flex items-center justify-between text-[11px] font-medium text-tinta/55">
                      <span>Ocupación de hoy</span>
                      <span className="dato-clinico">{ocupacion}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-linea/70">
                      <div
                        className="h-full rounded-full bg-cat-laboratorio transition-[width] duration-300"
                        style={{ width: `${ocupacion}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-tinta/50">
                      {datos.hoy_habilitado === false
                        ? datos.hoy_motivo_cierre === 'bloqueado'
                          ? 'Hoy el laboratorio está bloqueado para nuevas reservas.'
                          : 'Hoy el laboratorio no atiende según los días configurados.'
                        : datos.cupo_maximo_diario === 0
                          ? 'Las reservas de laboratorio están cerradas con el cupo actual.'
                          : `${datos.citas_activas_hoy} de ${datos.cupo_maximo_diario} cupos usados hoy.`}
                    </p>
                  </div>
                );
              })()}
            </section>
          </div>

          <div className="space-y-5">
            <section className="card p-4 sm:p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                <CalendarOff size={16} className="text-carmesi" />
                Bloqueos puntuales
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-tinta/55">
                Feriados, mantenimiento o ausencias. Un bloqueo no cancela citas
                existentes: solo cierra esas fechas para nuevas reservas y permite
                reagendar o cancelar las citas afectadas.
              </p>

              <form onSubmit={crearBloqueo} className="mt-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="bloqueo-lab-inicio">
                      Desde
                    </label>
                    <input
                      id="bloqueo-lab-inicio"
                      type="date"
                      value={fechaInicio}
                      onChange={(evento) => setFechaInicio(evento.target.value)}
                      className="input py-2"
                      required
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="bloqueo-lab-fin">
                      Hasta
                    </label>
                    <input
                      id="bloqueo-lab-fin"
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
                  <label className="label" htmlFor="bloqueo-lab-motivo">
                    Motivo (opcional)
                  </label>
                  <input
                    id="bloqueo-lab-motivo"
                    className="input py-2"
                    placeholder="Ej. Feriado, mantenimiento…"
                    maxLength={300}
                    value={motivo}
                    onChange={(evento) => setMotivo(evento.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={creandoBloqueo}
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

            <section className="card p-4 sm:p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                <CheckCircle2 size={16} className="text-cat-consulta" />
                Cómo funciona
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-tinta/60">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-laboratorio" />
                  Los días desactivados y los bloqueos se muestran como cerrados en el
                  calendario y no aceptan nuevas reservas.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-laboratorio" />
                  Las citas de laboratorio se confirman automáticamente cuando el día está
                  habilitado y tiene cupo.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-laboratorio" />
                  Si un día está lleno, cerrado o bloqueado, el sistema propone la fecha
                  más próxima con cupo disponible.
                </li>
              </ul>
            </section>
          </div>
        </div>
      )}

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
                        {fechaCalendario(fechaInput(cita.fecha))}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge {...config} />
                        {cita.paciente?.cedula && (
                          <span className="dato-clinico text-[11px] text-tinta/50">
                            Cédula: {cita.paciente.cedula}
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
                      {cargandoCupos ? (
                        <p className="flex items-center gap-2 text-xs text-tinta/55">
                          <Loader2 size={13} className="animate-spin" />
                          Buscando fechas con cupo disponible…
                        </p>
                      ) : fechasCupos.length === 0 ? (
                        <p className="text-xs leading-relaxed text-tinta/55">
                          No hay fechas con cupo disponible fuera del rango bloqueado. Puede
                          cancelar la cita o cerrar y resolverla más adelante.
                        </p>
                      ) : (
                        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-semibold text-tinta/55">
                              Nueva fecha
                            </span>
                            <select
                              value={fechaCupoActiva}
                              onChange={(evento) => {
                                setReagendarFecha(evento.target.value);
                              }}
                              className="input py-2"
                            >
                              {fechasCupos.map((fecha) => {
                                const dia = cuposValidos.find((item) => item.fecha === fecha);
                                const restantes = dia?.cupos_restantes ?? 0;
                                return (
                                  <option key={fecha} value={fecha}>
                                    {fechaCalendario(fecha)} · {restantes} cupo
                                    {restantes === 1 ? '' : 's'}
                                  </option>
                                );
                              })}
                            </select>
                          </label>
                          <button
                            type="button"
                            onClick={() => reagendarCita(cita)}
                            disabled={ocupado || !diaCupoActivo}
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
