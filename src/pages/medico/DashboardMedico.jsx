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
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="skeleton h-3 w-28" />
            <div className="skeleton h-6 w-52" />
          </div>
          <div className="skeleton h-9 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, indice) => (
            <div key={indice} className="skeleton h-[86px] rounded-2xl" />
          ))}
        </div>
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

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-medium text-tinta/50">{fechaLarga(new Date())}</p>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-tinta sm:text-2xl">
            {esStaff ? 'Laboratorio clínico' : 'Resumen de la unidad'} · {saludo()}, {nombre}
          </h1>
          <p className="mt-0.5 text-xs text-tinta/55">
            {esStaff
              ? 'Movimiento del laboratorio y de la agenda de la unidad.'
              : 'Pulso de la unidad y lo que requiere tu atención hoy.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/medico/agenda" className="btn-secondary btn-sm">
            <CalendarDays size={15} />
            Ver agenda
          </Link>
          <Link
            to={esStaff ? '/medico/laboratorio' : '/medico/pacientes'}
            className="btn-primary btn-sm"
          >
            {esStaff ? 'Ir al laboratorio' : 'Ver pacientes'}
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <StatCard
          etiqueta="Citas hoy"
          valor={kpis.citasHoy ?? 0}
          detalle={`${kpis.citasPorConfirmar ?? 0} pendientes de confirmar`}
          icono={CalendarDays}
          tono="consulta"
          to="/medico/agenda"
        />
        <StatCard
          etiqueta="Laboratorio"
          valor={kpis.examenesPendientes ?? 0}
          detalle="Exámenes por cargar"
          icono={FlaskConical}
          tono="laboratorio"
          to="/medico/laboratorio"
        />
        <StatCard
          etiqueta="Pacientes"
          valor={kpis.pacientes ?? 0}
          detalle="En seguimiento activo"
          icono={Users}
          tono="imagen"
          to="/medico/pacientes"
        />
        {esStaff ? (
          <StatCard
            etiqueta="Por confirmar"
            valor={kpis.citasPorConfirmar ?? 0}
            detalle="Citas apartadas"
            icono={Clock3}
            tono="otro"
            to="/medico/agenda"
          />
        ) : (
          <StatCard
            etiqueta="Mensajes"
            valor={kpis.mensajesSinLeer ?? 0}
            detalle="Sin leer"
            icono={MessageCircle}
            tono="otro"
            to="/medico/chat"
          />
        )}
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.35fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-linea/70 px-4 py-2.5">
            <div className="flex items-baseline gap-2">
              <h2 className="text-sm font-semibold text-tinta">Agenda de hoy</h2>
              <span className="dato-clinico text-[11px] text-tinta/45">{agendaHoy.length} citas</span>
            </div>
            <Link
              to="/medico/agenda"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-carmesi hover:text-carmesi-oscuro"
            >
              Abrir agenda
              <ChevronRight size={13} />
            </Link>
          </div>

          {proximaCita && (
            <div className="flex flex-col gap-2 border-b border-linea/70 bg-papel px-4 py-2.5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar nombre={proximaCita.paciente?.nombre} tamano="sm" />
                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-tinta/50">Próxima cita</p>
                  <p className="truncate text-xs font-semibold text-tinta">
                    {proximaCita.paciente?.nombre}
                  </p>
                </div>
              </div>
              <div className="sm:ml-auto sm:text-right">
                <p className="text-xs font-semibold tabular-nums text-tinta">
                  {fechaMedia(proximaCita.fecha_hora)} · {hora(proximaCita.fecha_hora)}
                </p>
                <p className="truncate text-[11px] text-tinta/55">
                  {truncar(proximaCita.motivo_consulta || 'Consulta cardiológica', 46)}
                </p>
              </div>
            </div>
          )}

          <div className="divide-y divide-linea/60">
            {agendaHoy.slice(0, 8).map((cita) => {
              const config = configEstadoCita(cita.estado);
              return (
                <div
                  key={cita.id}
                  className="flex items-center gap-3 px-4 py-2 transition hover:bg-papel"
                >
                  <span className="dato-clinico w-12 shrink-0 text-xs font-medium text-tinta/70">
                    {hora(cita.fecha_hora)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-tinta">
                      {cita.paciente?.nombre || 'Bloque'}
                    </p>
                    <p className="truncate text-[11px] text-tinta/50">
                      {truncar(cita.motivo_consulta || 'Consulta', 44)}
                    </p>
                  </div>
                  <Badge {...config} className="hidden px-2 py-0.5 text-[10px] sm:inline-flex" />
                </div>
              );
            })}
            {agendaHoy.length === 0 && (
              <p className="px-4 py-8 text-center text-xs text-tinta/50">
                Sin citas registradas para hoy.
              </p>
            )}
          </div>
          {agendaHoy.length > 8 && (
            <Link
              to="/medico/agenda"
              className="flex items-center justify-center gap-1 border-t border-linea/70 px-3 py-2 text-[11px] font-semibold text-carmesi hover:bg-papel"
            >
              Ver las {agendaHoy.length} citas de hoy
              <ChevronRight size={13} />
            </Link>
          )}
        </section>

        <div className="space-y-3">
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-linea/70 px-4 py-2.5">
              <div className="flex items-baseline gap-2">
                <h2 className="text-sm font-semibold text-tinta">Laboratorio pendiente</h2>
                <span className="dato-clinico text-[11px] text-tinta/45">
                  {examenesPendientes.length}
                </span>
              </div>
              <Link
                to="/medico/laboratorio"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-carmesi hover:text-carmesi-oscuro"
              >
                Abrir
                <ChevronRight size={13} />
              </Link>
            </div>

            <div className="divide-y divide-linea/60">
              {examenesPendientes.slice(0, 5).map((examen) => (
                <Link
                  key={examen.id}
                  to="/medico/laboratorio"
                  className="flex items-center gap-3 border-l-4 border-l-cat-laboratorio px-4 py-2 transition hover:bg-papel"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-cat-laboratorio-bg text-cat-laboratorio">
                    <FlaskConical size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-tinta">
                      {examen.examen?.nombre}
                    </p>
                    <p className="truncate text-[11px] text-tinta/50">
                      {examen.paciente?.nombre} · {fechaMedia(examen.fecha)}
                    </p>
                  </div>
                  <ChevronRight size={14} className="shrink-0 text-tinta/25" />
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

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-linea/70 px-4 py-2.5">
              <h2 className="text-sm font-semibold text-tinta">Próximas citas</h2>
              <Link
                to="/medico/agenda"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-carmesi hover:text-carmesi-oscuro"
              >
                Ver agenda
                <ChevronRight size={13} />
              </Link>
            </div>

            <div className="divide-y divide-linea/60">
              {proximasCitas.slice(0, 4).map((cita) => {
                const config = configEstadoCita(cita.estado);
                return (
                  <Link
                    key={cita.id}
                    to={cita.paciente?.id ? `/medico/pacientes/${cita.paciente.id}` : '/medico/agenda'}
                    className="flex items-center gap-2.5 px-4 py-2 transition hover:bg-papel"
                  >
                    <span className="dato-clinico w-11 shrink-0 text-xs font-medium text-tinta/75">
                      {hora(cita.fecha_hora)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-tinta">
                        {cita.paciente?.nombre}
                      </p>
                      <p className="truncate text-[10px] text-tinta/50">
                        {fechaMedia(cita.fecha_hora)} ·{' '}
                        {truncar(cita.motivo_consulta || 'Consulta cardiológica', 34)}
                      </p>
                    </div>
                    <Badge {...config} className="hidden px-2 py-0.5 text-[10px] sm:inline-flex" />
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
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-linea/70 px-4 py-2.5">
          <div className="flex items-baseline gap-2">
            <h2 className="text-sm font-semibold text-tinta">Pacientes recientes</h2>
            <span className="text-[11px] text-tinta/45">Últimas actualizaciones de expedientes</span>
          </div>
          <Link
            to="/medico/pacientes"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-carmesi hover:text-carmesi-oscuro"
          >
            Ver todos
            <ChevronRight size={13} />
          </Link>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="tabla">
            <thead>
              <tr>
                <th>Paciente</th>
                <th className="text-right">Edad</th>
                <th>Médico tratante</th>
                <th>Tratamiento</th>
                <th>Próxima cita</th>
                <th aria-label="Abrir" />
              </tr>
            </thead>
            <tbody>
              {pacientesRecientes.slice(0, 8).map((paciente) => (
                <tr key={paciente.id}>
                  <td className="py-2.5">
                    <Link
                      to={`/medico/pacientes/${paciente.id}`}
                      className="flex items-center gap-2.5"
                    >
                      <Avatar nombre={paciente.nombre} tamano="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-tinta">
                          {paciente.nombre}
                        </span>
                        <span className="block truncate text-[11px] text-tinta/50">
                          {paciente.email}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="dato-clinico py-2.5 text-right text-xs font-medium text-tinta/65">
                    {paciente.edad ?? '—'}
                  </td>
                  <td className="py-2.5 text-xs text-tinta/60">
                    {paciente.medico_tratante?.nombre ?? '—'}
                  </td>
                  <td className="py-2.5">
                    {paciente.tratamiento_activo ? (
                      <span className="inline-flex max-w-[210px] items-center gap-1.5 rounded-lg bg-cat-imagen-bg px-2 py-0.5 text-[11px] font-medium text-cat-imagen">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cat-imagen" />
                        <span className="truncate">
                          {paciente.tratamiento_activo.nombre_tratamiento}
                        </span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-tinta/45">Sin tratamiento activo</span>
                    )}
                  </td>
                  <td className="py-2.5 text-xs font-medium tabular-nums text-tinta/60">
                    {paciente.proxima_cita
                      ? `${fechaMedia(paciente.proxima_cita.fecha_hora)} · ${hora(
                          paciente.proxima_cita.fecha_hora
                        )}`
                      : '—'}
                  </td>
                  <td className="py-2.5 text-right">
                    <Link
                      to={`/medico/pacientes/${paciente.id}`}
                      className="btn-icon h-7 w-7"
                      aria-label={`Abrir expediente de ${paciente.nombre}`}
                    >
                      <ChevronRight size={15} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-linea/60 md:hidden">
          {pacientesRecientes.slice(0, 6).map((paciente) => (
            <Link
              key={paciente.id}
              to={`/medico/pacientes/${paciente.id}`}
              className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-papel"
            >
              <Avatar nombre={paciente.nombre} tamano="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-tinta">{paciente.nombre}</p>
                <p className="truncate text-[11px] text-tinta/50">
                  {paciente.edad ? `${paciente.edad} años` : 'Edad no registrada'} ·{' '}
                  {paciente.tratamiento_activo ? 'En tratamiento' : 'Sin tratamiento'}
                </p>
              </div>
              <ChevronRight size={15} className="text-tinta/25" />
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
    </div>
  );
}
