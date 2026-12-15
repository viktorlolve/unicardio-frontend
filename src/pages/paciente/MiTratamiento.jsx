import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardList,
  HeartPulse,
  Info,
  MessageCircle,
  Pill,
  Stethoscope,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { configEstadoTratamiento } from '../../data/estados.js';
import { fechaCalendario, truncar } from '../../utils/formato.js';

export default function MiTratamiento() {
  const { datos, cargando, error, recargar } = useFetch('/tratamientos');

  const tratamientos = datos ?? [];
  const { activos, historial } = useMemo(
    () => ({
      activos: tratamientos.filter((tratamiento) => tratamiento.estado === 'activo'),
      historial: tratamientos.filter((tratamiento) => tratamiento.estado !== 'activo'),
    }),
    [tratamientos]
  );

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Mi salud</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
          Mi tratamiento
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-500">
          Indicaciones y esquema de tratamiento actualizado por tu médico tratante.
        </p>
      </header>

      {cargando && !datos && <Cargando filas={3} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <>
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <HeartPulse size={15} className="text-brand-600" />
              <h2 className="text-sm font-extrabold text-ink-900">Tratamiento vigente</h2>
            </div>

            {activos.length === 0 ? (
              <div className="card">
                <EmptyState
                  icono={Pill}
                  titulo="No tienes un tratamiento activo"
                  descripcion="Cuando tu médico registre indicaciones para ti, aparecerán en esta sección."
                  accion={
                    <Link to="/paciente/chat" className="btn-secondary btn-sm">
                      <MessageCircle size={14} />
                      Consultar a mi médico
                    </Link>
                  }
                />
              </div>
            ) : (
              activos.map((tratamiento) => (
                <article key={tratamiento.id} className="card overflow-hidden">
                  <div className="relative bg-gradient-to-br from-brand-900 via-brand-900 to-brand-800 px-5 py-5 text-white sm:px-6">
                    <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-brand-400/20 blur-3xl" />
                    <div className="relative flex items-start gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-brand-200 ring-1 ring-inset ring-white/10">
                        <Pill size={20} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-extrabold leading-snug sm:text-lg">
                            {tratamiento.nombre_tratamiento}
                          </h3>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 ring-1 ring-inset ring-emerald-300/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                            Activo
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-brand-100/65">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={12} className="text-brand-300" />
                            Desde {fechaCalendario(tratamiento.fecha_inicio)}
                          </span>
                          {tratamiento.duracion_estimada_texto && (
                            <span className="inline-flex items-center gap-1.5">
                              <ClipboardList size={12} className="text-brand-300" />
                              Duración: {tratamiento.duracion_estimada_texto}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5">
                            <Stethoscope size={12} className="text-brand-300" />
                            {tratamiento.medico?.nombre}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 p-5 sm:p-6">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
                        Medicamentos e indicaciones
                      </p>
                      {tratamiento.descripcion ? (
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-700">
                          {tratamiento.descripcion}
                        </p>
                      ) : (
                        <p className="mt-2 text-sm text-ink-400">
                          Sin descripción detallada registrada.
                        </p>
                      )}
                    </div>

                    {tratamiento.recomendaciones_proxima_consulta && (
                      <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                        <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wide text-brand-800">
                          <Info size={14} />
                          Recomendaciones para tu próxima consulta
                        </p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-700">
                          {tratamiento.recomendaciones_proxima_consulta}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              ))
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-extrabold text-ink-900">Historial de tratamientos</h2>
              {historial.length > 0 && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold text-ink-500">
                  {historial.length}
                </span>
              )}
            </div>

            {historial.length === 0 ? (
              <div className="card">
                <EmptyState
                  icono={ClipboardList}
                  titulo="Sin tratamientos anteriores"
                  descripcion="Los tratamientos finalizados o suspendidos quedarán guardados aquí."
                  compacto
                />
              </div>
            ) : (
              <div className="space-y-3">
                {historial.map((tratamiento) => (
                  <article key={tratamiento.id} className="card p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-extrabold text-ink-900">
                            {tratamiento.nombre_tratamiento}
                          </h3>
                          <Badge {...configEstadoTratamiento(tratamiento.estado)} />
                        </div>
                        <p className="mt-1 text-[11px] font-medium text-ink-400">
                          Desde {fechaCalendario(tratamiento.fecha_inicio)}
                          {tratamiento.duracion_estimada_texto
                            ? ` · ${tratamiento.duracion_estimada_texto}`
                            : ''}{' '}
                          · {tratamiento.medico?.nombre}
                        </p>
                      </div>
                    </div>

                    {tratamiento.descripcion && (
                      <p className="mt-3 text-sm leading-relaxed text-ink-600">
                        {tratamiento.descripcion}
                      </p>
                    )}

                    {tratamiento.recomendaciones_proxima_consulta && (
                      <div className="mt-3 rounded-xl bg-cream-50 px-3.5 py-3 ring-1 ring-slate-100">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                          Recomendaciones registradas
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-600">
                          {truncar(tratamiento.recomendaciones_proxima_consulta, 240)}
                        </p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <div className="flex items-start gap-2.5 rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
        <Info size={15} className="mt-0.5 shrink-0 text-brand-600" />
        <p>
          Esta información complementa, pero no sustituye, las indicaciones de tu médico. No
          modifiques ni suspendas ningún medicamento por tu cuenta; si presentas molestias o
          dudas, escríbele por mensaje o solicita una consulta.
        </p>
      </div>
    </div>
  );
}
