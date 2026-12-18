import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  CalendarCheck2,
  CheckCircle2,
  ClipboardPlus,
  FlaskConical,
  Loader2,
  MapPin,
  Stethoscope,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import RegistrarEstudioModal from '../../components/estudios/RegistrarEstudioModal.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { configEstadoCita } from '../../data/estados.js';
import { fechaCalendario, hoyISO, hora, nombreCorto } from '../../utils/formato.js';

const ESTADOS_MEDICOS_ACTIVOS = ['apartada', 'confirmada', 'recordatorio_enviado'];

const CLASE_TIPO = {
  medica: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/20',
  laboratorio: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20',
};

/** Las citas de laboratorio son por día completo: se ubican al inicio del día. */
function ordenFechaDia(valor) {
  const ymd = String(valor ?? '').slice(0, 10);
  const ms = new Date(`${ymd}T04:00:00.000Z`).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

export default function Hoy() {
  const { notificar } = useToast();
  const { datos, cargando, error, recargar } = useFetch('/agenda/hoy', {
    intervalo: 30000,
  });
  const [accionando, setAccionando] = useState(null);
  const [registro, setRegistro] = useState(null);

  const medicas = useMemo(() => datos?.citas_medicas ?? [], [datos]);
  const laboratorio = useMemo(
    () => datos?.citas_laboratorio ?? [],
    [datos]
  );

  const filas = useMemo(() => {
    const lista = [];
    for (const cita of medicas) {
      lista.push({
        tipo: 'medica',
        id: cita.id,
        cita,
        orden: new Date(cita.fecha_hora).getTime(),
      });
    }
    for (const cita of laboratorio) {
      lista.push({
        tipo: 'laboratorio',
        id: cita.id,
        cita,
        orden: ordenFechaDia(cita.fecha),
      });
    }
    return lista.sort(
      (a, b) =>
        a.orden - b.orden ||
        a.tipo.localeCompare(b.tipo) ||
        String(a.id).localeCompare(String(b.id))
    );
  }, [medicas, laboratorio]);

  const pendientes = filas.filter((fila) =>
    ESTADOS_MEDICOS_ACTIVOS.includes(fila.cita.estado)
  ).length;

  const marcarLlegada = async (cita) => {
    setAccionando(`${cita.id}:llego`);
    try {
      if (cita.estado === 'apartada') {
        await api(`/citas/${cita.id}/confirmar`, { method: 'POST' });
      }
      await api(`/citas/${cita.id}/completar`, { method: 'POST' });
      notificar('Paciente marcado como llegado (cita completada).');
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setAccionando(null);
    }
  };

  const marcarNoLlegada = async (cita) => {
    setAccionando(`${cita.id}:no-llego`);
    try {
      await api(`/citas/${cita.id}/no-asistio`, { method: 'POST' });
      notificar('Inasistencia registrada en la agenda.');
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setAccionando(null);
    }
  };

  const abrirRegistro = (fila) => {
    const { cita, tipo } = fila;
    const pacienteId = cita.paciente?.id ?? cita.paciente_id ?? null;
    if (!pacienteId) return;
    setRegistro({
      paciente: {
        id: pacienteId,
        nombre: cita.paciente?.nombre ?? 'Paciente',
      },
      medicoId:
        tipo === 'medica' ? cita.medico_id ?? cita.medico?.id ?? null : null,
      fecha: hoyISO(),
    });
  };

  const alGuardarEstudio = () => {
    setRegistro(null);
    notificar('Estudio registrado.');
    recargar(true);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Agenda del día</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">Hoy</h1>
          <p className="mt-1 text-sm text-tinta/60">
            Citas médicas y de laboratorio de hoy en una sola lista, ordenadas por
            hora.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-tinta/70 ring-1 ring-linea">
            <CalendarCheck2 size={15} className="text-carmesi" />
            {fechaCalendario(hoyISO())}
          </span>
          <Link to="/medico/agenda" className="btn-secondary btn-sm">
            Ver agenda completa
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="card px-4 py-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-tinta/55">
            <span className="h-1.5 w-1.5 rounded-full bg-cat-consulta" />
            Citas médicas
          </p>
          <p className="dato-clinico mt-1 text-2xl font-medium text-tinta">
            {medicas.length}
          </p>
        </div>
        <div className="card px-4 py-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-tinta/55">
            <span className="h-1.5 w-1.5 rounded-full bg-cat-laboratorio" />
            Laboratorio
          </p>
          <p className="dato-clinico mt-1 text-2xl font-medium text-cat-laboratorio">
            {laboratorio.length}
          </p>
        </div>
        <div className="card px-4 py-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-tinta/55">
            <span className="h-1.5 w-1.5 rounded-full bg-cat-imagen" />
            Por atender
          </p>
          <p className="dato-clinico mt-1 text-2xl font-medium text-cat-imagen">
            {pendientes}
          </p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[11px] font-medium text-tinta/55">Total del día</p>
          <p className="dato-clinico mt-1 text-2xl font-medium text-tinta">
            {filas.length}
          </p>
        </div>
      </div>

      {cargando && !datos && <Cargando filas={4} />}
      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-tinta">Agenda unificada de hoy</h2>
            {cargando && <Loader2 size={16} className="animate-spin text-carmesi/70" />}
          </div>

          {filas.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={CalendarCheck2}
                titulo="No hay citas para hoy"
                descripcion="Cuando se agenden citas médicas o de laboratorio para hoy aparecerán aquí."
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {filas.map((fila) => {
                const { cita, tipo, id } = fila;
                const esMedica = tipo === 'medica';
                const config = configEstadoCita(cita.estado);
                const pacienteId = cita.paciente?.id ?? cita.paciente_id ?? null;
                const pacienteNombre = cita.paciente?.nombre ?? 'Paciente';
                const medicaActiva =
                  esMedica && ESTADOS_MEDICOS_ACTIVOS.includes(cita.estado);
                const ocupado = (accion) => accionando === `${id}:${accion}`;

                return (
                  <article key={`${tipo}-${id}`} className="card overflow-hidden">
                    <div className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
                      <div className="flex items-start gap-3 lg:w-44 lg:shrink-0">
                        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-papel ring-1 ring-linea">
                          {esMedica ? (
                            <>
                              <span className="dato-clinico text-base font-medium leading-none text-tinta">
                                {hora(cita.fecha_hora)}
                              </span>
                              <span className="mt-1 text-[10px] font-medium text-tinta/50">
                                {cita.duracion_minutos} min
                              </span>
                            </>
                          ) : (
                            <>
                              <FlaskConical size={18} className="text-cat-laboratorio" />
                              <span className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-tinta/50">
                                Todo el día
                              </span>
                            </>
                          )}
                        </div>
                        <span className={`chip lg:hidden ${CLASE_TIPO[tipo]}`}>
                          {esMedica ? 'Médica' : 'Laboratorio'}
                        </span>
                      </div>

                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar nombre={pacienteNombre} tamano="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {pacienteId ? (
                              <Link
                                to={`/medico/pacientes/${pacienteId}`}
                                className="truncate text-sm font-semibold text-tinta hover:text-carmesi"
                              >
                                {pacienteNombre}
                              </Link>
                            ) : (
                              <span className="text-sm font-semibold text-tinta">
                                {pacienteNombre}
                              </span>
                            )}
                            <span
                              className={`chip hidden lg:inline-flex ${CLASE_TIPO[tipo]}`}
                            >
                              {esMedica ? (
                                <>
                                  <Stethoscope size={11} />
                                  Cita médica
                                </>
                              ) : (
                                <>
                                  <FlaskConical size={11} />
                                  Laboratorio
                                </>
                              )}
                            </span>
                            <Badge {...config} />
                          </div>
                          <p className="mt-0.5 truncate text-xs font-medium text-tinta/60">
                            {esMedica
                              ? cita.motivo_consulta || 'Consulta cardiológica'
                              : 'Cita de laboratorio clínico'}
                          </p>
                          {esMedica && (
                            <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-tinta/50">
                              <MapPin size={11} />
                              {cita.sede?.nombre || 'Sede Principal'}
                              {cita.medico?.nombre
                                ? ` · ${nombreCorto(cita.medico.nombre)}`
                                : ''}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                        {medicaActiva && (
                          <>
                            <button
                              type="button"
                              onClick={() => marcarLlegada(cita)}
                              disabled={Boolean(accionando)}
                              className="btn-primary btn-sm"
                            >
                              {ocupado('llego') ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={14} />
                              )}
                              Llegó
                            </button>
                            <button
                              type="button"
                              onClick={() => marcarNoLlegada(cita)}
                              disabled={Boolean(accionando)}
                              className="btn-secondary btn-sm"
                            >
                              {ocupado('no-llego') ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Ban size={14} />
                              )}
                              No llegó
                            </button>
                          </>
                        )}

                        {pacienteId && (
                          <button
                            type="button"
                            onClick={() => abrirRegistro(fila)}
                            className="btn-secondary btn-sm"
                          >
                            <ClipboardPlus size={14} />
                            Registrar consulta
                          </button>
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
        Las citas médicas se muestran por hora y las de laboratorio como día completo.
        Los estados de cada tipo de cita se gestionan por separado.
      </p>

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
