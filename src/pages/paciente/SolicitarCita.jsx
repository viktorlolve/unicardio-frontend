import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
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
        <section className="card overflow-hidden border-l-4 border-l-cat-consulta">
          <div className="px-6 pt-8 text-center sm:px-8">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-cat-consulta-bg text-cat-consulta ring-1 ring-inset ring-cat-consulta/15">
              <CheckCircle2 size={24} />
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-tinta">
              Horario apartado
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-tinta/60">
              {resultado.mensaje ||
                'Tu horario quedó reservado. El equipo de la unidad confirmará la cita.'}
            </p>
          </div>

          <div className="space-y-4 p-6 sm:p-8">
            <div className="flex items-start gap-4 rounded-2xl bg-papel p-4 ring-1 ring-linea">
              <div className="w-16 shrink-0 rounded-2xl bg-white py-2.5 text-center ring-1 ring-linea">
                <p className="text-[10px] font-medium text-tinta/50">
                  {diaSemanaYMD(fechaInput(cita.fecha_hora))}
                </p>
                <p className="mt-0.5 text-2xl font-semibold leading-none text-tinta">
                  {diaNumeroYMD(fechaInput(cita.fecha_hora))}
                </p>
                <p className="mt-1 text-[10px] font-medium text-tinta/50">
                  {mesCortoYMD(fechaInput(cita.fecha_hora))}
                </p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold tabular-nums text-tinta">
                  {hora(cita.fecha_hora)}
                  <span className="ml-1.5 text-xs font-medium text-tinta/50">
                    · {cita.duracion_minutos} min
                  </span>
                </p>
                <p className="mt-0.5 text-sm font-medium text-tinta/80">
                  {cita.motivo_consulta || 'Consulta cardiológica'}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-tinta/50">
                  <Stethoscope size={12} />
                  {cita.medico?.nombre}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-tinta/50">
                  <MapPin size={12} />
                  {cita.sede?.nombre || 'Sede Principal'}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-papel px-4 py-3 text-xs leading-relaxed text-tinta/65 ring-1 ring-inset ring-linea">
              <p className="font-semibold text-tinta">Reserva temporal</p>
              <p className="mt-0.5">
                El horario se mantiene reservado hasta las{' '}
                <strong className="font-semibold text-tinta">
                  {hora(resultado.hold_expira_en)}
                </strong>{' '}
                del{' '}
                <strong className="font-semibold text-tinta">
                  {fechaMedia(resultado.hold_expira_en)}
                </strong>
                . La cita quedará confirmada cuando el equipo la valide; puedes revisar el
                estado en “Mis citas”.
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
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Solicitar una cita
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta/60">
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
              <div className="flex items-center gap-2 text-xs font-bold text-tinta/60">
                <CalendarDays size={15} className="text-carmesi" />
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
                          ? 'bg-carmesi text-white ring-carmesi'
                          : 'bg-white text-tinta/80 ring-linea hover:bg-papel'
                      }`}
                      aria-pressed={activo}
                    >
                      <span
                        className={`text-[10px] font-medium ${
                          activo ? 'text-white/80' : 'text-tinta/50'
                        }`}
                      >
                        {diaSemanaYMD(dia)}
                      </span>
                      <span className="mt-0.5 text-xl font-semibold leading-tight">
                        {diaNumeroYMD(dia)}
                      </span>
                      <span
                        className={`text-[10px] font-medium ${
                          activo ? 'text-white/80' : 'text-tinta/50'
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
                  <h2 className="text-sm font-semibold text-tinta">
                    Horarios del {fechaCalendario(fecha)}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-tinta/50">
                    {slots.length} horario(s) disponible(s) · Consulta de 45 minutos
                  </p>
                  <p className="mt-0.5 text-[11px] text-tinta/50">
                    Horario de consulta: 8:30 am a 1:45 pm · Los jueves no hay consulta
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-papel px-2.5 py-1 text-[10px] font-medium text-tinta/60 ring-1 ring-inset ring-linea">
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
                          ? 'border-carmesi-oscuro bg-carmesi/5 ring-2 ring-carmesi/20'
                          : 'border-linea bg-white hover:border-carmesi/30 hover:bg-papel'
                      }`}
                      aria-pressed={activo}
                    >
                      <span
                        className={`dato-clinico block text-base font-medium ${
                          activo ? 'text-carmesi' : 'text-tinta'
                        }`}
                      >
                        {hora(cita.fecha_hora)}
                      </span>
                      <span className="mt-0.5 block text-[10px] font-semibold text-tinta/50">
                        {cita.duracion_minutos} minutos
                      </span>
                    </button>
                  );
                })}
              </div>

              {slots.length === 0 && esJueves(fecha) ? (
                <div className="card p-6 sm:p-8 text-center">
                  <div className="mx-auto flex flex-col items-center">
                    <CalendarDays size={32} className="text-carmesi mb-3" />
                    <h3 className="font-semibold text-tinta mb-2">
                      Consulta los jueves — Dr. Enrique Bujanda
                    </h3>
                    <p className="max-w-sm text-sm text-tinta/60 leading-relaxed">
                      Los jueves el Dr. Enrique Bujanda pasa consulta en
                      <strong>Tinaquillo</strong>. Para agendar, comunícate directamente
                      al <strong className="font-semibold">+58 412-000-0001</strong>.
                    </p>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icono={Clock3}
                  titulo="Sin horarios para este día"
                  descripcion="Selecciona otro día con disponibilidad."
                  compacto
                />
              )}
            </section>

            <div className="flex items-start gap-2 rounded-xl bg-linea/45 px-4 py-3 text-[11px] leading-relaxed text-tinta/60">
              <Info size={14} className="mt-0.5 shrink-0 text-tinta/45" />
              <p>
                Esta agenda es para consultas programadas. Si tienes dolor torácico, falta de
                aire intensa o desmayo, acude al servicio de emergencia más cercano: la unidad
                no maneja emergencias.
              </p>
            </div>
          </div>

          <aside className="self-start lg:sticky lg:top-24">
            <form onSubmit={apartar} className="card space-y-4 p-5">
              <div>
                <p className="eyebrow">Tu selección</p>
                {citaSeleccionada ? (
                  <div className="mt-3 rounded-2xl bg-papel p-4 ring-1 ring-linea">
                    <p className="text-xs font-medium text-tinta/50">
                      {fechaCalendario(fechaInput(citaSeleccionada.fecha_hora))}
                    </p>
                    <p className="dato-clinico mt-1 text-2xl font-medium text-tinta">
                      {hora(citaSeleccionada.fecha_hora)}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-tinta/60">
                      <Stethoscope size={12} />
                      {citaSeleccionada.medico?.nombre}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-tinta/60">
                      <MapPin size={12} />
                      {citaSeleccionada.sede?.nombre || 'Sede Principal'}
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 rounded-2xl border border-dashed border-linea bg-papel/60 px-4 py-6 text-center">
                    <CalendarPlus size={22} className="mx-auto text-tinta/25" />
                    <p className="mt-2 text-xs font-semibold text-tinta/60">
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
                <p className="mt-1 text-right text-[10px] text-tinta/50">{motivo.length}/500</p>
              </div>

              {errorEnvio && (
                <p
                  role="alert"
                  className="flex items-start gap-1.5 text-xs font-medium text-alerta-clinica"
                >
                  <span aria-hidden="true">⚠</span>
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

              <p className="text-center text-[10px] leading-relaxed text-tinta/50">
                La reserva se mantiene por un tiempo limitado hasta la confirmación del equipo.
              </p>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
