import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  Clock3,
  FileText,
  FlaskConical,
  HeartPulse,
  MessageCircle,
  Pill,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import {
  configEstadoCita,
  configEstadoExamen,
  configEstadoTratamiento,
  configTipoDocumento,
} from '../../data/estados.js';
import {
  diaNumeroYMD,
  diaSemanaYMD,
  fechaCalendario,
  fechaInput,
  fechaLarga,
  fechaMedia,
  hora,
  mesCortoYMD,
  nombreCorto,
  saludo,
} from '../../utils/formato.js';

const ACCESOS = [
  {
    to: '/paciente/solicitar-cita',
    etiqueta: 'Solicitar cita',
    detalle: 'Elige día y hora',
    icono: CalendarPlus,
    tono: 'bg-brand-50 text-brand-700 ring-brand-100',
  },
  {
    to: '/paciente/resultados',
    etiqueta: 'Mis resultados',
    detalle: 'Laboratorio clínico',
    icono: FlaskConical,
    tono: 'bg-coral-50 text-coral-600 ring-coral-100',
  },
  {
    to: '/paciente/documentos',
    etiqueta: 'Documentos',
    detalle: 'Recetas y referencias',
    icono: FileText,
    tono: 'bg-sky-50 text-sky-700 ring-sky-100',
  },
  {
    to: '/paciente/tratamiento',
    etiqueta: 'Mi tratamiento',
    detalle: 'Indicaciones vigentes',
    icono: Pill,
    tono: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  },
];

export default function InicioPaciente() {
  const { usuario } = useAuth();
  const { datos, cargando, error, recargar } = useFetch('/pacientes/mi-perfil', {
    intervalo: 30000,
  });

  if (cargando && !datos) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-48 w-full rounded-3xl" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, indice) => (
            <div key={indice} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
        <Cargando filas={3} />
      </div>
    );
  }

  if (error && !datos) {
    return <ErrorEstado error={error} onReintentar={recargar} />;
  }

  const citas = datos?.citas ?? [];
  const documentos = datos?.documentos ?? [];
  const tratamientos = datos?.tratamientos ?? [];
  const examenes = datos?.examenes ?? [];
  const conversacion = datos?.conversacion;
  const noLeidos = conversacion?.no_leidos ?? 0;

  const ahora = Date.now();
  const proximaCita =
    citas
      .filter(
        (cita) =>
          new Date(cita.fecha_hora).getTime() >= ahora &&
          ['apartada', 'confirmada', 'recordatorio_enviado'].includes(cita.estado)
      )
      .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora))[0] ?? null;

  const tratamientoActivo = tratamientos.find((tratamiento) => tratamiento.estado === 'activo');
  const tratamientoAnterior = tratamientos.find(
    (tratamiento) => tratamiento.estado !== 'activo'
  );
  const ultimoLaboratorio = examenes.find((examen) => examen.estado === 'cargado');
  const examenesPendientes = examenes.filter((examen) => examen.estado === 'pendiente').length;

  const alertas = examenes.flatMap((examen) =>
    examen.resultados
      .filter((resultado) => resultado.fuera_de_rango)
      .map((resultado) => ({
        ...resultado,
        examen: examen.examen?.nombre,
        fecha: examen.fecha,
      }))
  );

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-900 to-brand-950 p-6 text-white shadow-xl shadow-brand-950/15 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-coral-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-200/70">
              {fechaLarga(new Date())}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {saludo()}, {nombreCorto(usuario?.nombre)}
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-100/65">
              Este es tu espacio de salud cardiovascular. Consulta tus citas, resultados,
              documentos y conversa con tu médico tratante.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                to="/paciente/solicitar-cita"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-900 shadow-sm transition hover:bg-brand-50"
              >
                <CalendarPlus size={16} />
                Solicitar cita
              </Link>
              <Link
                to="/paciente/chat"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/15"
              >
                <MessageCircle size={16} />
                Mis mensajes
                {noLeidos > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-coral-500 px-1.5 text-[10px] font-extrabold">
                    {noLeidos}
                  </span>
                )}
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur md:max-w-[260px]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-brand-200">
              <HeartPulse size={24} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-white">Unidad Cardiovascular</p>
              <p className="mt-0.5 text-[11px] leading-snug text-brand-100/55">
                Dr. Enrique Bujanda · Cardiología clínica
              </p>
              <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-brand-200/80">
                <ShieldCheck size={11} />
                Datos clínicos protegidos
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ACCESOS.map((acceso) => {
          const Icono = acceso.icono;
          return (
            <Link
              key={acceso.to}
              to={acceso.to}
              className="card card-hover flex items-center gap-3 p-3.5 sm:p-4"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${acceso.tono}`}
              >
                <Icono size={19} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-extrabold text-ink-900 sm:text-sm">
                  {acceso.etiqueta}
                </span>
                <span className="mt-0.5 block line-clamp-2 text-[10px] font-medium leading-snug text-ink-400 sm:text-[11px]">
                  {acceso.detalle}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {alertas.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-coral-200 bg-coral-50/70 p-4 sm:flex-row sm:items-center sm:p-5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-coral-100 text-coral-600">
            <AlertTriangle size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-coral-600">
              {alertas.length} valor(es) de laboratorio fuera de rango
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-coral-600/80">
              Tu médico revisará estos resultados en tu próxima consulta. Si tienes síntomas,
              comunícate por mensaje o acude a consulta.
            </p>
          </div>
          <Link to="/paciente/resultados" className="btn-secondary btn-sm shrink-0 self-start sm:self-auto">
            Ver resultados
            <ChevronRight size={14} />
          </Link>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="card flex flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Próxima consulta</p>
              <h2 className="mt-1 text-base font-extrabold text-ink-900">
                {proximaCita ? 'Tu cita está programada' : 'Sin citas próximas'}
              </h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
              <CalendarDays size={19} />
            </span>
          </div>

          {proximaCita ? (
            <>
              <div className="mt-4 flex items-start gap-4">
                <div className="w-16 shrink-0 rounded-2xl bg-cream-100 py-2.5 text-center ring-1 ring-slate-100">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-ink-400">
                    {diaSemanaYMD(fechaInput(proximaCita.fecha_hora))}
                  </p>
                  <p className="text-2xl font-extrabold leading-none text-ink-900">
                    {diaNumeroYMD(fechaInput(proximaCita.fecha_hora))}
                  </p>
                  <p className="mt-0.5 text-[9px] font-bold uppercase text-ink-400">
                    {mesCortoYMD(fechaInput(proximaCita.fecha_hora))}
                  </p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-extrabold text-ink-900">
                    {hora(proximaCita.fecha_hora)}
                    <span className="ml-1.5 text-xs font-semibold text-ink-400">
                      · {proximaCita.duracion_minutos} min
                    </span>
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-ink-700">
                    {proximaCita.motivo_consulta || 'Consulta cardiológica'}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-400">
                    <span className="inline-flex items-center gap-1">
                      <Stethoscope size={12} />
                      {proximaCita.medico?.nombre}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 size={12} />
                      {fechaCalendario(fechaInput(proximaCita.fecha_hora))}
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] text-ink-400">
                    {proximaCita.sede?.nombre || 'Sede Principal'}
                    {proximaCita.sede?.direccion ? ` · ${proximaCita.sede.direccion}` : ''}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <Badge {...configEstadoCita(proximaCita.estado)} />
                <Link
                  to="/paciente/citas"
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
                >
                  Ver mis citas
                  <ChevronRight size={14} />
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-4 flex flex-1 flex-col items-start justify-center rounded-2xl border border-dashed border-slate-200 bg-cream-50/60 p-5">
              <p className="text-sm font-semibold text-ink-700">
                No tienes una consulta programada.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">
                Revisa los horarios disponibles y aparta el que mejor te convenga.
              </p>
              <Link to="/paciente/solicitar-cita" className="btn-primary btn-sm mt-4">
                <CalendarPlus size={14} />
                Solicitar cita
              </Link>
            </div>
          )}
        </section>

        <section className="card flex flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Tratamiento</p>
              <h2 className="mt-1 text-base font-extrabold text-ink-900">
                {tratamientoActivo ? 'Tratamiento activo' : 'Sin tratamiento activo'}
              </h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100">
              <Pill size={19} />
            </span>
          </div>

          {tratamientoActivo ? (
            <>
              <div className="mt-4 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-extrabold leading-snug text-ink-900">
                    {tratamientoActivo.nombre_tratamiento}
                  </p>
                  <Badge {...configEstadoTratamiento(tratamientoActivo.estado)} />
                </div>
                <p className="mt-1 text-[11px] font-medium text-ink-400">
                  Desde {fechaCalendario(tratamientoActivo.fecha_inicio)}
                  {tratamientoActivo.duracion_estimada_texto
                    ? ` · ${tratamientoActivo.duracion_estimada_texto}`
                    : ''}
                </p>
                {tratamientoActivo.descripcion && (
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ink-600">
                    {tratamientoActivo.descripcion}
                  </p>
                )}
                {tratamientoActivo.recomendaciones_proxima_consulta && (
                  <div className="mt-3 rounded-xl bg-cream-50 px-3.5 py-3 ring-1 ring-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                      Para tu próxima consulta
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-600">
                      {tratamientoActivo.recomendaciones_proxima_consulta}
                    </p>
                  </div>
                )}
              </div>
              <Link
                to="/paciente/tratamiento"
                className="mt-4 inline-flex items-center gap-1 self-start text-xs font-bold text-brand-700 hover:text-brand-900"
              >
                Ver indicaciones completas
                <ChevronRight size={14} />
              </Link>
            </>
          ) : (
            <div className="mt-4 flex flex-1 flex-col items-start justify-center rounded-2xl border border-dashed border-slate-200 bg-cream-50/60 p-5">
              <p className="text-sm font-semibold text-ink-700">
                No hay un tratamiento activo registrado.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">
                {tratamientoAnterior
                  ? 'Puedes revisar tu historial de tratamientos anteriores.'
                  : 'Tu médico registrará las indicaciones después de tu consulta.'}
              </p>
              {tratamientoAnterior && (
                <Link
                  to="/paciente/tratamiento"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
                >
                  Ver historial
                  <ChevronRight size={14} />
                </Link>
              )}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Laboratorio</p>
              <h2 className="mt-1 text-base font-extrabold text-ink-900">
                {ultimoLaboratorio ? 'Últimos resultados' : 'Sin resultados cargados'}
              </h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-coral-50 text-coral-600 ring-1 ring-inset ring-coral-100">
              <FlaskConical size={19} />
            </span>
          </div>

          {ultimoLaboratorio ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <p className="text-sm font-extrabold text-ink-900">
                  {ultimoLaboratorio.examen?.nombre}
                </p>
                <Badge {...configEstadoExamen(ultimoLaboratorio.estado)} />
              </div>
              <p className="mt-1 text-[11px] text-ink-400">
                {fechaMedia(ultimoLaboratorio.fecha)} · Solicitó{' '}
                {ultimoLaboratorio.solicitante?.nombre}
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {ultimoLaboratorio.resultados.slice(0, 4).map((resultado) => (
                  <div
                    key={resultado.id}
                    className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 ring-1 ring-inset ${
                      resultado.fuera_de_rango
                        ? 'bg-coral-50/70 ring-coral-100'
                        : 'bg-cream-50 ring-slate-100'
                    }`}
                  >
                    <span className="truncate text-xs font-semibold text-ink-700">
                      {resultado.parametro?.nombre_parametro}
                    </span>
                    <span
                      className={`shrink-0 text-xs font-extrabold ${
                        resultado.fuera_de_rango ? 'text-coral-600' : 'text-ink-900'
                      }`}
                    >
                      {resultado.valor} {resultado.parametro?.unidad}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-ink-400">
                  {ultimoLaboratorio.resultados.length} parámetro(s)
                  {ultimoLaboratorio.resultados.some((resultado) => resultado.fuera_de_rango) &&
                    ` · ${ultimoLaboratorio.resultados.filter((r) => r.fuera_de_rango).length} fuera de rango`}
                  {examenesPendientes > 0 && ` · ${examenesPendientes} examen(es) pendiente(s)`}
                </p>
                <Link
                  to="/paciente/resultados"
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
                >
                  Ver todos
                  <ChevronRight size={14} />
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-cream-50/60 p-5">
              <p className="text-sm font-semibold text-ink-700">
                Aún no hay resultados disponibles.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">
                {examenesPendientes > 0
                  ? `Tienes ${examenesPendientes} examen(es) pendiente(s). El laboratorio cargará los resultados pronto.`
                  : 'Cuando tu médico solicite un examen de laboratorio aparecerá aquí.'}
              </p>
              <Link
                to="/paciente/resultados"
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
              >
                Ir a mis resultados
                <ChevronRight size={14} />
              </Link>
            </div>
          )}
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Documentos</p>
              <h2 className="mt-1 text-base font-extrabold text-ink-900">
                Tus archivos clínicos
              </h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-100">
              <FileText size={19} />
            </span>
          </div>

          {documentos.length > 0 ? (
            <>
              <div className="mt-4 divide-y divide-slate-50">
                {documentos.slice(0, 3).map((documento) => {
                  const config = configTipoDocumento(documento.tipo);
                  return (
                    <div key={documento.id} className="flex items-center gap-3 py-2.5 first:pt-0">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cream-100 text-brand-700">
                        <FileText size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-ink-900">
                          {documento.nombre_archivo}
                        </p>
                        <p className="mt-0.5 text-[10px] text-ink-400">
                          {config.etiqueta} · {fechaMedia(documento.fecha)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Link
                to="/paciente/documentos"
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
              >
                Ver todos los documentos
                <ChevronRight size={14} />
              </Link>
            </>
          ) : (
            <div className="mt-4">
              <EmptyState
                icono={FileText}
                titulo="Sin documentos"
                descripcion="Los documentos clínicos que cargue tu médico aparecerán aquí."
                compacto
              />
            </div>
          )}
        </section>
      </div>

      {conversacion && noLeidos > 0 && (
        <Link
          to="/paciente/chat"
          className="card card-hover flex items-center gap-3 border-brand-100 bg-brand-50/60 p-4"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-800 text-white">
            <MessageCircle size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-brand-900">
              Tienes {noLeidos} mensaje(s) nuevo(s) de tu médico
            </p>
            <p className="mt-0.5 truncate text-xs text-brand-700/70">
              {conversacion.ultimo_mensaje?.contenido || 'Abre tus mensajes para leerlos.'}
            </p>
          </div>
          <ArrowRight size={17} className="shrink-0 text-brand-700" />
        </Link>
      )}
    </div>
  );
}
