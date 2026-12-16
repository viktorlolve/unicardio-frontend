import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  FlaskConical,
  MessageCircle,
  Users,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import StatCard from '../../components/StatCard.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { configEstadoCita } from '../../data/estados.js';
import {
  capitalizar,
  fechaLarga,
  fechaMedia,
  hora,
  nombreCorto,
  saludo,
  truncar,
} from '../../utils/formato.js';

export default function DashboardMedico() {
  const { usuario, esStaff } = useAuth();
  const { datos, cargando, error, recargar } = useFetch('/dashboard/resumen');

  if (cargando && !datos) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton h-7 w-64" />
        </div>
        <div className="skeleton h-56 w-full rounded-3xl" />
        <Cargando filas={4} />
      </div>
    );
  }

  if (error && !datos) {
    return <ErrorEstado error={error} onReintentar={recargar} />;
  }

  const kpis = datos?.kpis ?? {};
  const agendaHoy = datos?.agendaHoy ?? [];
  const proximasCitas = datos?.proximasCitas ?? [];
  const examenesPendientes = datos?.examenesPendientes ?? [];
  const pacientesRecientes = datos?.pacientesRecientes ?? [];

  const proximaCita = proximasCitas[0] ?? agendaHoy[0] ?? null;
  const nombre = nombreCorto(usuario?.nombre);
  const tituloHero = esStaff ? 'Laboratorio clínico' : 'Tu agenda de hoy';

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{fechaLarga(new Date())}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-[1.75rem]">
            {saludo()}, {nombre}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {esStaff
              ? 'Este es el movimiento del laboratorio y de la agenda de la unidad.'
              : 'Este es el pulso de la unidad y lo que requiere tu atención hoy.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/medico/agenda" className="btn-secondary">
            <CalendarDays size={16} />
            Ver agenda
          </Link>
          <Link
            to={esStaff ? '/medico/laboratorio' : '/medico/pacientes'}
            className="btn-primary"
          >
            {esStaff ? 'Ir al laboratorio' : 'Ver pacientes'}
            <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-900 to-brand-950 p-6 text-white shadow-xl shadow-brand-950/15 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-coral-500/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px]" />

        <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-100/80">
              <span className="h-1.5 w-1.5 rounded-full bg-coral-400" />
              {esStaff ? 'Bioanálisis · Sede Principal' : 'Portal médico · Sede Principal'}
            </span>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {tituloHero}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-100/60">
              {esStaff
                ? `Hay ${kpis.examenesPendientes ?? 0} examen(es) pendiente(s) de carga y ${kpis.citasHoy ?? 0} cita(s) programada(s) para hoy.`
                : `Tienes ${kpis.citasHoy ?? 0} cita(s) para hoy y ${kpis.citasPorConfirmar ?? 0} por confirmar.`}
            </p>

            <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-4">
              <div>
                <p className="text-5xl font-extrabold leading-none tracking-tight">
                  {String(kpis.citasHoy ?? 0).padStart(2, '0')}
                </p>
                <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-100/50">
                  Citas hoy
                </p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div>
                <p className="text-5xl font-extrabold leading-none tracking-tight text-brand-300">
                  {String(kpis.citasPorConfirmar ?? 0).padStart(2, '0')}
                </p>
                <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-100/50">
                  Por confirmar
                </p>
              </div>
            </div>

            {proximaCita ? (
              <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <Avatar nombre={proximaCita.paciente?.nombre} tamano="sm" className="ring-brand-900" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-brand-100/45">
                      Próxima cita
                    </p>
                    <p className="truncate text-sm font-extrabold">
                      {proximaCita.paciente?.nombre}
                    </p>
                  </div>
                </div>
                <div className="sm:ml-auto sm:text-right">
                  <p className="text-sm font-extrabold">
                    {fechaMedia(proximaCita.fecha_hora)} · {hora(proximaCita.fecha_hora)}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-brand-100/55">
                    {truncar(proximaCita.motivo_consulta || 'Consulta cardiológica', 46)}
                  </p>
                </div>
                <Link
                  to="/medico/agenda"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
                  aria-label="Ver agenda"
                >
                  <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <p className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs text-brand-100/60">
                No hay más citas programadas. La agenda está disponible para nuevos
                apartados.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-100/45">
                Movimiento de hoy
              </p>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-brand-100/70">
                {agendaHoy.length} citas
              </span>
            </div>
            <div className="mt-3 space-y-1.5">
              {agendaHoy.slice(0, 4).map((cita) => {
                const config = configEstadoCita(cita.estado);
                return (
                  <div
                    key={cita.id}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/[0.05]"
                  >
                    <span className="w-11 shrink-0 text-xs font-extrabold text-brand-200">
                      {hora(cita.fecha_hora)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-white">
                        {cita.paciente?.nombre || 'Bloque'}
                      </p>
                      <p className="truncate text-[10px] text-brand-100/45">
                        {truncar(cita.motivo_consulta || 'Consulta', 34)}
                      </p>
                    </div>
                    <Badge {...config} className="hidden px-2 py-0.5 text-[9px] sm:inline-flex" />
                  </div>
                );
              })}
              {agendaHoy.length === 0 && (
                <p className="rounded-xl border border-dashed border-white/10 px-3 py-6 text-center text-xs text-brand-100/45">
                  Sin citas registradas para hoy.
                </p>
              )}
            </div>
            {agendaHoy.length > 4 && (
              <Link
                to="/medico/agenda"
                className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] px-3 py-2 text-[11px] font-bold text-brand-100/70 transition hover:bg-white/10 hover:text-white"
              >
                Ver las {agendaHoy.length} citas
                <ChevronRight size={13} />
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          etiqueta="Citas hoy"
          valor={kpis.citasHoy ?? 0}
          detalle={`${kpis.citasPorConfirmar ?? 0} pendientes de confirmar`}
          icono={CalendarDays}
          tono="brand"
          to="/medico/agenda"
        />
        <StatCard
          etiqueta="Laboratorio"
          valor={kpis.examenesPendientes ?? 0}
          detalle="Exámenes por cargar"
          icono={FlaskConical}
          tono="coral"
          to="/medico/laboratorio"
        />
        <StatCard
          etiqueta="Pacientes"
          valor={kpis.pacientes ?? 0}
          detalle="En seguimiento activo"
          icono={Users}
          tono="sky"
          to="/medico/pacientes"
        />
        {esStaff ? (
          <StatCard
            etiqueta="Por confirmar"
            valor={kpis.citasPorConfirmar ?? 0}
            detalle="Citas apartadas"
            icono={Clock3}
            tono="amber"
            to="/medico/agenda"
          />
        ) : (
          <StatCard
            etiqueta="Mensajes"
            valor={kpis.mensajesSinLeer ?? 0}
            detalle="Sin leer"
            icono={MessageCircle}
            tono="amber"
            to="/medico/chat"
          />
        )}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-extrabold text-ink-900">Próximas citas</h2>
              <p className="mt-0.5 text-[11px] text-ink-400">Confirmaciones y seguimiento</p>
            </div>
            <Link
              to="/medico/agenda"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
            >
              Ver agenda
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-slate-50">
            {proximasCitas.slice(0, 5).map((cita) => {
              const config = configEstadoCita(cita.estado);
              return (
                <Link
                  key={cita.id}
                  to={cita.paciente?.id ? `/medico/pacientes/${cita.paciente.id}` : '/medico/agenda'}
                  className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-cream-50 sm:px-5"
                >
                  <div className="w-12 shrink-0 text-right">
                    <p className="text-sm font-extrabold text-ink-900">{hora(cita.fecha_hora)}</p>
                    <p className="text-[10px] font-semibold text-ink-400">
                      {fechaMedia(cita.fecha_hora)}
                    </p>
                  </div>
                  <Avatar nombre={cita.paciente?.nombre} tamano="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink-900">
                      {cita.paciente?.nombre}
                    </p>
                    <p className="truncate text-[11px] text-ink-400">
                      {truncar(cita.motivo_consulta || 'Consulta cardiológica', 52)}
                    </p>
                  </div>
                  <Badge {...config} className="hidden sm:inline-flex" />
                  <ChevronRight size={16} className="shrink-0 text-slate-300" />
                </Link>
              );
            })}

            {proximasCitas.length === 0 && (
              <EmptyState
                icono={CalendarDays}
                titulo="No hay próximas citas"
                descripcion="Cuando un paciente aparte un horario aparecerá aquí."
                compacto
              />
            )}
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-extrabold text-ink-900">Laboratorio pendiente</h2>
              <p className="mt-0.5 text-[11px] text-ink-400">Resultados por cargar</p>
            </div>
            <Link
              to="/medico/laboratorio"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
            >
              Abrir
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-slate-50">
            {examenesPendientes.slice(0, 5).map((examen) => (
              <Link
                key={examen.id}
                to="/medico/laboratorio"
                className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-cream-50 sm:px-5"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-coral-50 text-coral-600 ring-1 ring-inset ring-coral-100">
                  <FlaskConical size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink-900">
                    {examen.examen?.nombre}
                  </p>
                  <p className="truncate text-[11px] text-ink-400">
                    {examen.paciente?.nombre} · {fechaMedia(examen.fecha)}
                  </p>
                </div>
                <ChevronRight size={16} className="shrink-0 text-slate-300" />
              </Link>
            ))}

            {examenesPendientes.length === 0 && (
              <EmptyState
                icono={FlaskConical}
                titulo="Laboratorio al día"
                descripcion="No hay exámenes pendientes de carga."
                compacto
              />
            )}
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-extrabold text-ink-900">Pacientes recientes</h2>
            <p className="mt-0.5 text-[11px] text-ink-400">Últimas actualizaciones de expedientes</p>
          </div>
          <Link
            to="/medico/pacientes"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
          >
            Ver todos
            <ChevronRight size={14} />
          </Link>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="tabla">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Edad</th>
                <th>Médico tratante</th>
                <th>Tratamiento</th>
                <th>Próxima cita</th>
                <th aria-label="Abrir" />
              </tr>
            </thead>
            <tbody>
              {pacientesRecientes.map((paciente) => (
                <tr key={paciente.id}>
                  <td>
                    <Link
                      to={`/medico/pacientes/${paciente.id}`}
                      className="flex items-center gap-2.5"
                    >
                      <Avatar nombre={paciente.nombre} tamano="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-ink-900">
                          {paciente.nombre}
                        </span>
                        <span className="block truncate text-[11px] text-ink-400">
                          {paciente.email}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="text-sm font-semibold text-ink-500">
                    {paciente.edad ?? '—'}
                  </td>
                  <td className="text-sm text-ink-500">
                    {paciente.medico_tratante?.nombre ?? '—'}
                  </td>
                  <td>
                    {paciente.tratamiento_activo ? (
                      <span className="inline-flex max-w-[210px] items-center gap-1.5 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        <span className="truncate">
                          {paciente.tratamiento_activo.nombre_tratamiento}
                        </span>
                      </span>
                    ) : (
                      <span className="text-xs text-ink-400">Sin tratamiento activo</span>
                    )}
                  </td>
                  <td className="text-sm font-medium text-ink-500">
                    {paciente.proxima_cita
                      ? `${fechaMedia(paciente.proxima_cita.fecha_hora)} · ${hora(
                          paciente.proxima_cita.fecha_hora
                        )}`
                      : '—'}
                  </td>
                  <td className="text-right">
                    <Link
                      to={`/medico/pacientes/${paciente.id}`}
                      className="btn-icon h-8 w-8"
                      aria-label={`Abrir expediente de ${paciente.nombre}`}
                    >
                      <ChevronRight size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-slate-50 md:hidden">
          {pacientesRecientes.map((paciente) => (
            <Link
              key={paciente.id}
              to={`/medico/pacientes/${paciente.id}`}
              className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-cream-50"
            >
              <Avatar nombre={paciente.nombre} tamano="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink-900">{paciente.nombre}</p>
                <p className="truncate text-[11px] text-ink-400">
                  {paciente.edad ? `${paciente.edad} años` : 'Edad no registrada'} ·{' '}
                  {paciente.tratamiento_activo ? 'En tratamiento' : 'Sin tratamiento'}
                </p>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </Link>
          ))}
        </div>

        {pacientesRecientes.length === 0 && (
          <EmptyState
            icono={Users}
            titulo="Aún no hay pacientes"
            descripcion="Cree el primer expediente desde la sección Pacientes."
            compacto
          />
        )}
      </section>

      <p className="pb-2 text-center text-[10px] font-medium uppercase tracking-[0.16em] text-ink-400">
        {capitalizar(usuario?.cargo || 'Portal médico')} · UnicardioHA
      </p>
    </div>
  );
}
