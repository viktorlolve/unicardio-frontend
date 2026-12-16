import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
  Stethoscope,
} from 'lucide-react';
import EmptyState from '../../components/EmptyState.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import {
  diaNumeroYMD,
  diaSemanaYMD,
  fechaCalendario,
  fechaInput,
  fechaMedia,
  hora,
  mesCortoYMD,
  TZ,
} from '../../utils/formato.js';

/** Hora "HH:MM" en zona de Venezuela para una fecha ISO. */
function horaLocalCaracas(valor) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(valor));
}

/**
 * Bloques de consulta de 45 minutos.
 * Rango: desde las 8:30 am hasta que la última cita termine a la 1:45 pm,
 * por lo que el último horario disponible para iniciar es la 1:00 pm.
 */
const BLOQUE_MINUTOS = 45;
const HORA_INICIO_MINUTOS = 8 * 60 + 30; // 08:30
const HORA_FIN_MINUTOS = 13 * 60 + 45; // 13:45 (fin de la última cita)

function horarioValido(fechaHora) {
  const [hh, mm] = horaLocalCaracas(fechaHora).split(':').map(Number);
  const minutos = hh * 60 + mm;
  return (
    minutos >= HORA_INICIO_MINUTOS &&
    minutos + BLOQUE_MINUTOS <= HORA_FIN_MINUTOS &&
    (minutos - HORA_INICIO_MINUTOS) % BLOQUE_MINUTOS === 0
  );
}

/** Los jueves no se agenda consulta. */
function esJueves(fechaHora) {
  const ymd = fechaInput(fechaHora);
  return ymd ? new Date(`${ymd}T12:00:00Z`).getDay() === 4 : false;
}

export default function SolicitarCita() {
  const { notificar } = useToast();
  const { datos, cargando, error, recargar } = useFetch('/citas/disponibles?limite=500');

  const [fecha, setFecha] = useState('');
  const [seleccion, setSeleccion] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState('');
  const [resultado, setResultado] = useState(null);

  const disponibles = datos ?? [];

  const fechas = useMemo(() => {
    const unicas = new Set();
    disponibles.forEach((cita) => {
      if (esJueves(cita.fecha_hora) || !horarioValido(cita.fecha_hora)) return;
      unicas.add(fechaInput(cita.fecha_hora));
    });
    return [...unicas].sort();
  }, [disponibles]);

  useEffect(() => {
    if (!fechas.length) {
      if (fecha) setFecha('');
      return;
    }
    if (!fecha || !fechas.includes(fecha)) setFecha(fechas[0]);
  }, [fechas, fecha]);

  const slots = useMemo(
    () =>
      disponibles
        .filter(
          (cita) =>
            fechaInput(cita.fecha_hora) === fecha &&
            !esJueves(cita.fecha_hora) &&
            horarioValido(cita.fecha_hora)
        )
        .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora)),
    [disponibles, fecha]
  );

  const citaSeleccionada = disponibles.find((cita) => cita.id === seleccion) ?? null;

  const cambiarFecha = (nueva) => {
    setFecha(nueva);
    setSeleccion(null);
    setErrorEnvio('');
  };

  const apartar = async (evento) => {
    evento.preventDefault();
    if (!seleccion) {
      setErrorEnvio('Selecciona un horario disponible antes de continuar.');
      return;
    }
    setEnviando(true);
    setErrorEnvio('');
    try {
      const respuesta = await api(`/citas/${seleccion}/apartar`, {
        method: 'POST',
        body: { motivo_consulta: motivo.trim() || undefined },
      });
      setResultado(respuesta);
      setSeleccion(null);
      setMotivo('');
      notificar('Horario apartado. El equipo confirmará tu cita.');
      recargar(true);
    } catch (err) {
      setErrorEnvio(err.message);
      if (err.status === 409) recargar(true);
    } finally {
      setEnviando(false);
    }
  };

  if (resultado) {
    const cita = resultado.cita;
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <section className="card overflow-hidden">
          <div className="relative bg-gradient-to-br from-brand-900 via-brand-900 to-brand-950 px-6 py-8 text-center text-white">
            <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-brand-400/20 blur-3xl" />
            <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-400/20 text-emerald-300 ring-1 ring-inset ring-emerald-300/30">
              <CheckCircle2 size={28} />
            </span>
            <h1 className="relative mt-4 text-2xl font-extrabold tracking-tight">
              Horario apartado
            </h1>
            <p className="relative mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-100/70">
              {resultado.mensaje ||
                'Tu horario quedó reservado. El equipo de la unidad confirmará la cita.'}
            </p>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex items-start gap-4 rounded-2xl bg-cream-50 p-4 ring-1 ring-slate-100">
              <div className="w-16 shrink-0 rounded-2xl bg-white py-2.5 text-center ring-1 ring-slate-200">
                <p className="text-[9px] font-bold uppercase tracking-wide text-ink-400">
                  {diaSemanaYMD(fechaInput(cita.fecha_hora))}
                </p>
                <p className="text-2xl font-extrabold leading-none text-ink-900">
                  {diaNumeroYMD(fechaInput(cita.fecha_hora))}
                </p>
                <p className="mt-0.5 text-[9px] font-bold uppercase text-ink-400">
                  {mesCortoYMD(fechaInput(cita.fecha_hora))}
                </p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-extrabold text-ink-900">
                  {hora(cita.fecha_hora)}
                  <span className="ml-1.5 text-xs font-semibold text-ink-400">
                    · {cita.duracion_minutos} min
                  </span>
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink-700">
                  {cita.motivo_consulta || 'Consulta cardiológica'}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-400">
                  <Stethoscope size={12} />
                  {cita.medico?.nombre}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-400">
                  <MapPin size={12} />
                  {cita.sede?.nombre || 'Sede Principal'}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-100">
              <p className="font-bold">Reserva temporal</p>
              <p className="mt-0.5">
                El horario se mantiene reservado hasta las{' '}
                <strong>{hora(resultado.hold_expira_en)}</strong> del{' '}
                <strong>{fechaMedia(resultado.hold_expira_en)}</strong>. La cita quedará
                confirmada cuando el equipo la valide; puedes revisar el estado en “Mis citas”.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setResultado(null)}
                className="btn-secondary"
              >
                Solicitar otro horario
              </button>
              <Link to="/paciente/citas" className="btn-primary">
                Ver mis citas
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Agenda del paciente</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
          Solicitar una cita
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-500">
          Elige el día y la hora que prefieras. El horario quedará apartado mientras el equipo
          de la unidad confirma tu consulta.
        </p>
      </header>

      {cargando && !datos && (
        <div className="space-y-4">
          <div className="skeleton h-20 w-full rounded-2xl" />
          <Cargando filas={4} />
        </div>
      )}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && disponibles.length === 0 && (
        <div className="card">
          <EmptyState
            icono={CalendarDays}
            titulo="No hay horarios disponibles por ahora"
            descripcion="La agenda se actualiza con frecuencia. Intenta nuevamente más tarde o comunícate con la unidad."
            accion={
              <button type="button" onClick={() => recargar()} className="btn-secondary btn-sm">
                <RefreshCw size={14} />
                Actualizar agenda
              </button>
            }
          />
        </div>
      )}

      {datos && disponibles.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-4">
            <section className="card p-3 sm:p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-ink-500">
                <CalendarDays size={15} className="text-brand-600" />
                Días con disponibilidad
              </div>
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {fechas.map((dia) => {
                  const activo = dia === fecha;
                  return (
                    <button
                      key={dia}
                      type="button"
                      onClick={() => cambiarFecha(dia)}
                      className={`flex w-16 shrink-0 flex-col items-center rounded-xl px-2 py-2.5 ring-1 ring-inset transition ${
                        activo
                          ? 'bg-brand-800 text-white ring-brand-800'
                          : 'bg-white text-ink-700 ring-slate-200 hover:bg-cream-50'
                      }`}
                      aria-pressed={activo}
                    >
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wide ${
                          activo ? 'text-brand-200' : 'text-ink-400'
                        }`}
                      >
                        {diaSemanaYMD(dia)}
                      </span>
                      <span className="text-xl font-extrabold leading-tight">
                        {diaNumeroYMD(dia)}
                      </span>
                      <span
                        className={`text-[9px] font-bold uppercase ${
                          activo ? 'text-brand-200' : 'text-ink-400'
                        }`}
                      >
                        {mesCortoYMD(dia)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-ink-900">
                    Horarios del {fechaCalendario(fecha)}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-ink-400">
                    {slots.length} horario(s) disponible(s) · Consulta de 45 minutos
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-400">
                    Horario de consulta: 8:30 am a 1:45 pm · Los jueves no hay consulta
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-100">
                  <Clock3 size={11} />
                  Hora de Venezuela
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map((cita) => {
                  const activo = seleccion === cita.id;
                  return (
                    <button
                      key={cita.id}
                      type="button"
                      onClick={() => {
                        setSeleccion(cita.id);
                        setErrorEnvio('');
                      }}
                      className={`rounded-xl border px-3 py-3 text-center transition ${
                        activo
                          ? 'border-brand-700 bg-brand-50 ring-2 ring-brand-600/20'
                          : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-cream-50'
                      }`}
                      aria-pressed={activo}
                    >
                      <span
                        className={`block text-base font-extrabold ${
                          activo ? 'text-brand-800' : 'text-ink-900'
                        }`}
                      >
                        {hora(cita.fecha_hora)}
                      </span>
                      <span className="mt-0.5 block text-[10px] font-semibold text-ink-400">
                        {cita.duracion_minutos} minutos
                      </span>
                    </button>
                  );
                })}
              </div>

              {slots.length === 0 && (
                <EmptyState
                  icono={Clock3}
                  titulo="Sin horarios para este día"
                  descripcion="Selecciona otro día con disponibilidad."
                  compacto
                />
              )}
            </section>

            <div className="flex items-start gap-2 rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
              <Info size={14} className="mt-0.5 shrink-0 text-brand-600" />
              <p>
                Si necesitas atención urgente por dolor torácico, falta de aire intensa o
                desmayo, no esperes una cita: acude al servicio de emergencia más cercano.
              </p>
            </div>
          </div>

          <aside className="self-start lg:sticky lg:top-24">
            <form onSubmit={apartar} className="card space-y-4 p-5">
              <div>
                <p className="eyebrow">Tu selección</p>
                {citaSeleccionada ? (
                  <div className="mt-3 rounded-2xl bg-cream-50 p-4 ring-1 ring-slate-100">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink-400">
                      {fechaCalendario(fechaInput(citaSeleccionada.fecha_hora))}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-ink-900">
                      {hora(citaSeleccionada.fecha_hora)}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-ink-500">
                      <Stethoscope size={12} />
                      {citaSeleccionada.medico?.nombre}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-500">
                      <MapPin size={12} />
                      {citaSeleccionada.sede?.nombre || 'Sede Principal'}
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-cream-50/60 px-4 py-6 text-center">
                    <CalendarPlus size={22} className="mx-auto text-slate-300" />
                    <p className="mt-2 text-xs font-semibold text-ink-500">
                      Selecciona un horario para continuar.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="label" htmlFor="motivo-cita">
                  Motivo de consulta (opcional)
                </label>
                <textarea
                  id="motivo-cita"
                  className="input min-h-20 resize-y"
                  value={motivo}
                  onChange={(evento) => setMotivo(evento.target.value)}
                  maxLength={500}
                  placeholder="Ej. Control de tensión arterial, revisión de resultados…"
                />
                <p className="mt-1 text-right text-[10px] text-ink-400">{motivo.length}/500</p>
              </div>

              {errorEnvio && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                  {errorEnvio}
                </p>
              )}

              <button
                type="submit"
                disabled={!citaSeleccionada || enviando}
                className="btn-primary w-full"
              >
                {enviando ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <CalendarPlus size={16} />
                )}
                {enviando ? 'Apartando horario…' : 'Apartar este horario'}
              </button>

              <p className="text-center text-[10px] leading-relaxed text-ink-400">
                La reserva se mantiene por un tiempo limitado hasta la confirmación del equipo.
              </p>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
