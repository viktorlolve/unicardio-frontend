import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  Clock3,
  FileText,
  Flame,
  FlaskConical,
  HeartPulse,
  MessageCircle,
  Percent,
  Pill,
  Scale,
  ShieldCheck,
  Stethoscope,
  TestTube,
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
import {
  campoComposicion,
  campoFueraDeRango,
  formatearValorComposicion,
  rangoTextoComposicion,
} from '../../data/composicionCorporal.js';

const METRICAS_COMPOSICION_RESUMEN = [
  { clave: 'peso_kg', icono: Scale },
  { clave: 'imc', icono: Activity },
  { clave: 'grasa_corporal_pct', icono: Percent },
  { clave: 'masa_grasa_kg', icono: Flame },
];

const ACCESOS = [
  {
    to: '/paciente/solicitar-laboratorio',
    etiqueta: 'Cita laboratorio',
    detalle: 'Elige un día con cupo',
    icono: TestTube,
    tono: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/15',
  },
  {
    to: '/paciente/solicitar-cita',
    etiqueta: 'Solicitar cita',
    detalle: 'Elige día y hora',
    icono: CalendarPlus,
    tono: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/15',
  },
  {
    to: '/paciente/resultados',
    etiqueta: 'Mis resultados',
    detalle: 'Laboratorio clínico',
    icono: FlaskConical,
    tono: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/15',
  },
  {
    to: '/paciente/documentos',
    etiqueta: 'Documentos',
    detalle: 'Recetas y referencias',
    icono: FileText,
    tono: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/15',
  },
  {
    to: '/paciente/tratamiento',
    etiqueta: 'Mi tratamiento',
    detalle: 'Indicaciones vigentes',
    icono: Pill,
    tono: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/15',
  },
];

export default function InicioPaciente() {
  const { usuario } = useAuth();
  const { datos, cargando, error, recargar } = useFetch('/pacientes/mi-perfil', {
    intervalo: 30000,
  });
  const {
    datos: medicionesComposicion,
    cargando: cargandoComposicion,
    error: errorComposicion,
    recargar: recargarComposicion,
  } = useFetch('/composicion-corporal', { intervalo: 30000 });

  if (cargando && !datos) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-44 w-full rounded-3xl" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, indice) => (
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
  const ultimaMedicion =
    Array.isArray(medicionesComposicion) && medicionesComposicion.length > 0
      ? medicionesComposicion[0]
      : null;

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
    <div className="space-y-6">
      <section className="card p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium text-tinta/50">{fechaLarga(new Date())}</p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-tinta sm:text-3xl">
              {saludo()}, {nombreCorto(usuario?.nombre)}
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-tinta/60">
              Este es tu espacio de salud cardiovascular. Consulta tus citas, resultados,
              documentos y conversa con tu médico tratante.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link to="/paciente/solicitar-cita" className="btn-primary">
                <CalendarPlus size={16} />
                Solicitar cita
              </Link>
              <Link to="/paciente/solicitar-laboratorio" className="btn-secondary">
                <TestTube size={16} />
                Cita de laboratorio
              </Link>
              <Link
                to="/paciente/chat"
                className="btn-ghost relative"
              >
                <MessageCircle size={16} />
                Mis mensajes
                {noLeidos > 0 && (
                  <span className="dato-clinico grid h-5 min-w-5 place-items-center rounded-full bg-cat-imagen px-1.5 text-[10px] font-medium text-white">
                    {noLeidos}
                  </span>
                )}
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 items-start gap-3 rounded-2xl bg-papel p-4 ring-1 ring-inset ring-linea lg:max-w-[250px]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-consulta-bg text-cat-consulta">
              <HeartPulse size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-tinta">Unidad Cardiovascular</p>
              <p className="mt-0.5 text-[11px] leading-snug text-tinta/55">
                Dr. Enrique Bujanda · Cardiología clínica
              </p>
              <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-tinta/50">
                <ShieldCheck size={11} />
                Datos clínicos protegidos
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ACCESOS.map((acceso) => {
          const Icono = acceso.icono;
          return (
            <Link
              key={acceso.to}
              to={acceso.to}
              className="card card-hover flex items-center gap-3 p-4"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${acceso.tono}`}
              >
                <Icono size={18} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-tinta sm:text-sm">
                  {acceso.etiqueta}
                </span>
                <span className="mt-0.5 block line-clamp-2 text-[10px] font-medium leading-snug text-tinta/50 sm:text-[11px]">
                  {acceso.detalle}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {alertas.length > 0 && (
        <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className="mt-0.5 shrink-0 text-base leading-none text-alerta-clinica" aria-hidden="true">
              ⚠
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-tinta">
                {alertas.length} valor(es) de laboratorio fuera de rango
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-tinta/60">
                Tu médico revisará estos resultados en tu próxima consulta. Si tienes síntomas,
                comunícate por mensaje o acude a consulta.
              </p>
            </div>
          </div>
          <Link
            to="/paciente/resultados"
            className="btn-secondary btn-sm shrink-0 self-start sm:self-auto"
          >
            Ver resultados
            <ChevronRight size={14} />
          </Link>
        </div>
      )}

      <section className="card p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Composición corporal</p>
            <h2 className="mt-1 text-lg font-bold text-tinta">
              {ultimaMedicion ? 'Tu última toma de peso' : 'Sin mediciones registradas'}
            </h2>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-biometria-bg text-cat-biometria ring-1 ring-inset ring-cat-biometria/15">
            <Scale size={19} />
          </span>
        </div>

        {cargandoComposicion && !ultimaMedicion ? (
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, indice) => (
              <div key={indice} className="skeleton h-24 rounded-2xl" />
            ))}
          </div>
        ) : errorComposicion && !ultimaMedicion ? (
          <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-linea bg-papel/60 p-5 sm:flex-row sm:items-center">
            <p className="text-sm text-tinta/70">
              No se pudo cargar tu información de composición corporal.
            </p>
            <button
              type="button"
              onClick={() => recargarComposicion()}
              className="btn-secondary btn-sm shrink-0"
            >
              Reintentar
            </button>
          </div>
        ) : ultimaMedicion ? (
          <>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="inline-flex flex-wrap items-center gap-1.5 text-xs font-medium text-tinta/60">
                <CalendarDays size={14} className="text-cat-biometria" />
                Última toma:
                <span className="font-semibold text-tinta">
                  {fechaCalendario(fechaInput(ultimaMedicion.fecha))}
                </span>
              </p>
              <Link
                to="/paciente/composicion-corporal"
                className="inline-flex items-center gap-1 text-xs font-semibold text-carmesi hover:text-carmesi-oscuro"
              >
                Ver composición corporal
                <ChevronRight size={14} />
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {METRICAS_COMPOSICION_RESUMEN.map(({ clave, icono: Icono }) => {
                const campo = campoComposicion(clave);
                const valor = ultimaMedicion[clave] ?? null;
                const fuera = campoFueraDeRango(campo, valor);
                const tieneReferencia =
                  (campo?.refMin !== null && campo?.refMin !== undefined) ||
                  (campo?.refMax !== null && campo?.refMax !== undefined);
                return (
                  <div
                    key={clave}
                    className="rounded-2xl bg-papel px-4 py-3.5 ring-1 ring-inset ring-linea"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-tinta/55">
                        <Icono
                          size={13}
                          className={`shrink-0 ${
                            fuera ? 'text-alerta-clinica' : 'text-cat-biometria'
                          }`}
                        />
                        <span className="truncate">{campo.etiqueta}</span>
                      </span>
                      {tieneReferencia && (
                        <span className="dato-clinico shrink-0 text-[10px] text-tinta/40">
                          Ref. {rangoTextoComposicion(campo)}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 flex flex-wrap items-baseline gap-1.5">
                      <span
                        className={`dato-clinico text-2xl font-medium ${
                          fuera ? 'text-alerta-clinica' : 'text-tinta'
                        }`}
                      >
                        {formatearValorComposicion(campo, valor)}
                      </span>
                      {valor !== null && valor !== undefined && campo.unidad && (
                        <span className="text-[11px] font-medium text-tinta/45">
                          {campo.unidad}
                        </span>
                      )}
                      {fuera && (
                        <span
                          className="text-sm font-medium text-alerta-clinica"
                          aria-label="Fuera de rango"
                          title={`Fuera de rango · referencia ${rangoTextoComposicion(campo)} ${campo.unidad}`}
                        >
                          ⚠
                        </span>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-linea bg-papel/60 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-tinta/80">
                Aún no tienes una medición de peso y composición corporal registrada.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-tinta/60">
                Cuando tu equipo médico registre una medición, verás aquí tu fecha, peso y grasa
                corporal.
              </p>
            </div>
            <Link
              to="/paciente/composicion-corporal"
              className="btn-secondary btn-sm shrink-0"
            >
              Composición corporal
              <ChevronRight size={14} />
            </Link>
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="card flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Próxima consulta</p>
              <h2 className="mt-1 text-lg font-bold text-tinta">
                {proximaCita ? 'Tu cita está programada' : 'Sin citas próximas'}
              </h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-consulta-bg text-cat-consulta ring-1 ring-inset ring-cat-consulta/15">
              <CalendarDays size={19} />
            </span>
          </div>

          {proximaCita ? (
            <>
              <div className="mt-5 flex items-start gap-4">
                <div className="w-16 shrink-0 rounded-2xl bg-papel py-2.5 text-center ring-1 ring-linea">
                  <p className="text-[10px] font-medium text-tinta/55">
                    {diaSemanaYMD(fechaInput(proximaCita.fecha_hora))}
                  </p>
                  <p className="mt-0.5 text-2xl font-semibold leading-none text-tinta">
                    {diaNumeroYMD(fechaInput(proximaCita.fecha_hora))}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-tinta/55">
                    {mesCortoYMD(fechaInput(proximaCita.fecha_hora))}
                  </p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-semibold tabular-nums text-tinta">
                    {hora(proximaCita.fecha_hora)}
                    <span className="ml-1.5 text-xs font-medium text-tinta/50">
                      · {proximaCita.duracion_minutos} min
                    </span>
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-tinta/80">
                    {proximaCita.motivo_consulta || 'Consulta cardiológica'}
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-tinta/55">
                    <span className="inline-flex items-center gap-1">
                      <Stethoscope size={12} />
                      {proximaCita.medico?.nombre}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 size={12} />
                      {fechaCalendario(fechaInput(proximaCita.fecha_hora))}
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] text-tinta/55">
                    {proximaCita.sede?.nombre || 'Sede Principal'}
                    {proximaCita.sede?.direccion ? ` · ${proximaCita.sede.direccion}` : ''}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-linea/70 pt-4">
                <Badge {...configEstadoCita(proximaCita.estado)} />
                <Link
                  to="/paciente/citas"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-carmesi hover:text-carmesi-oscuro"
                >
                  Ver mis citas
                  <ChevronRight size={14} />
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-5 flex flex-1 flex-col items-start justify-center rounded-2xl border border-dashed border-linea bg-papel/60 p-6">
              <p className="text-sm font-medium text-tinta/80">
                No tienes una consulta programada.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-tinta/60">
                Revisa los horarios disponibles y aparta el que mejor te convenga.
              </p>
              <Link to="/paciente/solicitar-cita" className="btn-primary btn-sm mt-4">
                <CalendarPlus size={14} />
                Solicitar cita
              </Link>
            </div>
          )}
        </section>

        <section className="card flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Tratamiento</p>
              <h2 className="mt-1 text-lg font-bold text-tinta">
                {tratamientoActivo ? 'Tratamiento activo' : 'Sin tratamiento activo'}
              </h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-imagen-bg text-cat-imagen ring-1 ring-inset ring-cat-imagen/15">
              <Pill size={19} />
            </span>
          </div>

          {tratamientoActivo ? (
            <>
              <div className="mt-5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-semibold leading-snug text-tinta">
                    {tratamientoActivo.nombre_tratamiento}
                  </p>
                  <Badge {...configEstadoTratamiento(tratamientoActivo.estado)} />
                </div>
                <p className="mt-1 text-[11px] font-medium text-tinta/50">
                  Desde {fechaCalendario(tratamientoActivo.fecha_inicio)}
                  {tratamientoActivo.duracion_estimada_texto
                    ? ` · ${tratamientoActivo.duracion_estimada_texto}`
                    : ''}
                </p>
                {tratamientoActivo.descripcion && (
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-tinta/70">
                    {tratamientoActivo.descripcion}
                  </p>
                )}
                {tratamientoActivo.recomendaciones_proxima_consulta && (
                  <div className="mt-4 rounded-xl bg-papel px-3.5 py-3 ring-1 ring-linea">
                    <p className="text-[11px] font-semibold text-tinta/60">
                      Para tu próxima consulta
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-tinta/70">
                      {tratamientoActivo.recomendaciones_proxima_consulta}
                    </p>
                  </div>
                )}
              </div>
              <Link
                to="/paciente/tratamiento"
                className="mt-5 inline-flex items-center gap-1 self-start text-xs font-semibold text-carmesi hover:text-carmesi-oscuro"
              >
                Ver indicaciones completas
                <ChevronRight size={14} />
              </Link>
            </>
          ) : (
            <div className="mt-5 flex flex-1 flex-col items-start justify-center rounded-2xl border border-dashed border-linea bg-papel/60 p-6">
              <p className="text-sm font-medium text-tinta/80">
                No hay un tratamiento activo registrado.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-tinta/60">
                {tratamientoAnterior
                  ? 'Puedes revisar tu historial de tratamientos anteriores.'
                  : 'Tu médico registrará las indicaciones después de tu consulta.'}
              </p>
              {tratamientoAnterior && (
                <Link
                  to="/paciente/tratamiento"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-carmesi hover:text-carmesi-oscuro"
                >
                  Ver historial
                  <ChevronRight size={14} />
                </Link>
              )}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="card p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Laboratorio</p>
              <h2 className="mt-1 text-lg font-bold text-tinta">
                {ultimoLaboratorio ? 'Últimos resultados' : 'Sin resultados cargados'}
              </h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-laboratorio-bg text-cat-laboratorio ring-1 ring-inset ring-cat-laboratorio/15">
              <FlaskConical size={19} />
            </span>
          </div>

          {ultimoLaboratorio ? (
            <>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-tinta">
                  {ultimoLaboratorio.examen?.nombre}
                </p>
                <Badge {...configEstadoExamen(ultimoLaboratorio.estado)} />
              </div>
              <p className="mt-1 text-[11px] text-tinta/50">
                {fechaMedia(ultimoLaboratorio.fecha)} · Solicitó{' '}
                {ultimoLaboratorio.solicitante?.nombre}
              </p>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {ultimoLaboratorio.resultados.slice(0, 4).map((resultado) => (
                  <div
                    key={resultado.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-papel px-3 py-2 ring-1 ring-inset ring-linea"
                  >
                    <span className="truncate text-xs font-medium text-tinta/75">
                      {resultado.parametro?.nombre_parametro}
                    </span>
                    <span
                      className={`dato-clinico shrink-0 text-xs font-medium ${
                        resultado.fuera_de_rango ? 'text-alerta-clinica' : 'text-tinta'
                      }`}
                    >
                      {resultado.valor} {resultado.parametro?.unidad}
                      {resultado.fuera_de_rango && (
                        <span className="ml-1" aria-label="Fuera de rango">
                          ⚠
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-medium text-tinta/50">
                  {ultimoLaboratorio.resultados.length} parámetro(s)
                  {ultimoLaboratorio.resultados.some((resultado) => resultado.fuera_de_rango) &&
                    ` · ${ultimoLaboratorio.resultados.filter((r) => r.fuera_de_rango).length} fuera de rango`}
                  {examenesPendientes > 0 && ` · ${examenesPendientes} examen(es) pendiente(s)`}
                </p>
                <Link
                  to="/paciente/resultados"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-carmesi hover:text-carmesi-oscuro"
                >
                  Ver todos
                  <ChevronRight size={14} />
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-linea bg-papel/60 p-6">
              <p className="text-sm font-medium text-tinta/80">
                Aún no hay resultados disponibles.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-tinta/60">
                {examenesPendientes > 0
                  ? `Tienes ${examenesPendientes} examen(es) pendiente(s). El laboratorio cargará los resultados pronto.`
                  : 'Cuando tu médico solicite un examen de laboratorio aparecerá aquí.'}
              </p>
              <Link
                to="/paciente/resultados"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-carmesi hover:text-carmesi-oscuro"
              >
                Ir a mis resultados
                <ChevronRight size={14} />
              </Link>
            </div>
          )}
        </section>

        <section className="card p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Documentos</p>
              <h2 className="mt-1 text-lg font-bold text-tinta">Tus archivos clínicos</h2>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-imagen-bg text-cat-imagen ring-1 ring-inset ring-cat-imagen/15">
              <FileText size={19} />
            </span>
          </div>

          {documentos.length > 0 ? (
            <>
              <div className="mt-4 divide-y divide-linea/60">
                {documentos.slice(0, 3).map((documento) => {
                  const config = configTipoDocumento(documento.tipo);
                  return (
                    <div key={documento.id} className="flex items-center gap-3 py-3 first:pt-2">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-papel text-tinta/60 ring-1 ring-inset ring-linea">
                        <FileText size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-tinta">
                          {documento.nombre_archivo}
                        </p>
                        <p className="mt-0.5 text-[10px] text-tinta/50">
                          {config.etiqueta} · {fechaMedia(documento.fecha)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Link
                to="/paciente/documentos"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-carmesi hover:text-carmesi-oscuro"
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
          className="card card-hover flex items-center gap-3 p-4 sm:p-5"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-imagen-bg text-cat-imagen">
            <MessageCircle size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-tinta">
              Tienes {noLeidos} mensaje(s) nuevo(s) de tu médico
            </p>
            <p className="mt-0.5 truncate text-xs text-tinta/55">
              {conversacion.ultimo_mensaje?.contenido || 'Abre tus mensajes para leerlos.'}
            </p>
          </div>
          <ArrowRight size={17} className="shrink-0 text-tinta/40" />
        </Link>
      )}
    </div>
  );
}
