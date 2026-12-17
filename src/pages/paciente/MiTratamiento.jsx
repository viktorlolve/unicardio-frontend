import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardList,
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
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Mi salud</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Mi tratamiento
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta/60">
          Indicaciones y esquema de tratamiento actualizado por tu médico tratante.
        </p>
      </header>

      {cargando && !datos && <Cargando filas={3} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <>
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Pill size={15} className="text-cat-imagen" />
              <h2 className="text-sm font-bold text-tinta">Tratamiento vigente</h2>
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
                <article
                  key={tratamiento.id}
                  className="card overflow-hidden border-l-4 border-l-cat-imagen p-6 sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cat-imagen-bg text-cat-imagen ring-1 ring-inset ring-cat-imagen/15">
                      <Pill size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold leading-snug text-tinta">
                          {tratamiento.nombre_tratamiento}
                        </h3>
                        <Badge {...configEstadoTratamiento(tratamiento.estado)} />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-tinta/55">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={12} />
                          Desde {fechaCalendario(tratamiento.fecha_inicio)}
                        </span>
                        {tratamiento.duracion_estimada_texto && (
                          <span className="inline-flex items-center gap-1.5">
                            <ClipboardList size={12} />
                            Duración: {tratamiento.duracion_estimada_texto}
                          </span>
                        )}
                        {tratamiento.medico?.nombre && (
                          <span className="inline-flex items-center gap-1.5">
                            <Stethoscope size={12} />
                            {tratamiento.medico.nombre}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 space-y-5">
                    <div className="border-t border-linea/70 pt-5">
                      <p className="text-[11px] font-medium text-tinta/50">
                        Medicamentos e indicaciones
                      </p>
                      {tratamiento.descripcion ? (
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-tinta/80">
                          {tratamiento.descripcion}
                        </p>
                      ) : (
                        <p className="mt-2 text-sm text-tinta/50">
                          Sin descripción detallada registrada.
                        </p>
                      )}
                    </div>

                    {tratamiento.recomendaciones_proxima_consulta && (
                      <div className="rounded-2xl bg-papel p-4 ring-1 ring-inset ring-linea">
                        <p className="flex items-center gap-2 text-[11px] font-semibold text-tinta/60">
                          <Info size={14} />
                          Recomendaciones para tu próxima consulta
                        </p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-tinta/75">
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
              <h2 className="text-sm font-bold text-tinta">Historial de tratamientos</h2>
              {historial.length > 0 && (
                <span className="dato-clinico rounded-full bg-linea/50 px-2.5 py-0.5 text-[11px] font-medium text-tinta/60">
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
                  <article key={tratamiento.id} className="card p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-tinta">
                            {tratamiento.nombre_tratamiento}
                          </h3>
                          <Badge {...configEstadoTratamiento(tratamiento.estado)} />
                        </div>
                        <p className="mt-1 text-[11px] font-medium text-tinta/50">
                          Desde {fechaCalendario(tratamiento.fecha_inicio)}
                          {tratamiento.duracion_estimada_texto
                            ? ` · ${tratamiento.duracion_estimada_texto}`
                            : ''}{' '}
                          · {tratamiento.medico?.nombre}
                        </p>
                      </div>
                    </div>

                    {tratamiento.descripcion && (
                      <p className="mt-3 text-sm leading-relaxed text-tinta/70">
                        {tratamiento.descripcion}
                      </p>
                    )}

                    {tratamiento.recomendaciones_proxima_consulta && (
                      <div className="mt-3 rounded-xl bg-papel px-3.5 py-3 ring-1 ring-linea">
                        <p className="text-[11px] font-medium text-tinta/50">
                          Recomendaciones registradas
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-tinta/70">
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

      <div className="flex items-start gap-2.5 rounded-xl bg-linea/45 px-4 py-3 text-[11px] leading-relaxed text-tinta/60">
        <Info size={15} className="mt-0.5 shrink-0 text-tinta/45" />
        <p>
          Esta información complementa, pero no sustituye, las indicaciones de tu médico. No
          modifiques ni suspendas ningún medicamento por tu cuenta; si presentas molestias o
          dudas, escríbele por mensaje o solicita una consulta.
        </p>
      </div>
    </div>
  );
}
