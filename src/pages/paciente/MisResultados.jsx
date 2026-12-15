import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  FlaskConical,
  Info,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { configEstadoExamen } from '../../data/estados.js';
import { fechaMedia, rangoReferencia } from '../../utils/formato.js';

const FILTROS = [
  { clave: 'todos', etiqueta: 'Todos', icono: FlaskConical },
  { clave: 'cargado', etiqueta: 'Con resultados', icono: CheckCircle2 },
  { clave: 'pendiente', etiqueta: 'Pendientes', icono: Clock3 },
];

export default function MisResultados() {
  const { datos, cargando, error, recargar } = useFetch('/laboratorio/examenes', {
    intervalo: 30000,
  });
  const [filtro, setFiltro] = useState('todos');
  const [abiertos, setAbiertos] = useState(() => new Set());
  const [inicializado, setInicializado] = useState(false);

  const examenes = datos ?? [];

  useEffect(() => {
    if (!datos || inicializado) return;
    const primero = datos.find((examen) => examen.estado === 'cargado');
    if (primero) setAbiertos(new Set([primero.id]));
    setInicializado(true);
  }, [datos, inicializado]);

  const conteos = useMemo(
    () => ({
      todos: examenes.length,
      cargado: examenes.filter((examen) => examen.estado === 'cargado').length,
      pendiente: examenes.filter((examen) => examen.estado === 'pendiente').length,
    }),
    [examenes]
  );

  const alertas = useMemo(
    () =>
      examenes.flatMap((examen) =>
        examen.resultados
          .filter((resultado) => resultado.fuera_de_rango)
          .map((resultado) => ({
            ...resultado,
            examen: examen.examen?.nombre,
          }))
      ),
    [examenes]
  );

  const filtrados = useMemo(
    () => examenes.filter((examen) => filtro === 'todos' || examen.estado === filtro),
    [examenes, filtro]
  );

  const alternar = (id) => {
    setAbiertos((previos) => {
      const siguiente = new Set(previos);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return siguiente;
    });
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Laboratorio clínico</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
          Mis resultados
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-500">
          Resultados de los exámenes solicitados por tu médico. Los valores fuera de rango se
          marcan automáticamente para tu seguimiento.
        </p>
      </header>

      {cargando && !datos && <Cargando filas={4} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <>
          {alertas.length > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl border border-coral-200 bg-coral-50/70 p-4 sm:flex-row sm:items-start sm:p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-coral-100 text-coral-600">
                <AlertTriangle size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-coral-600">
                  {alertas.length} valor(es) fuera del rango de referencia
                </p>
                <p className="mt-1 text-xs leading-relaxed text-coral-600/80">
                  Comparte estos resultados con tu médico en la próxima consulta. No ajustes
                  medicamentos por tu cuenta.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {alertas.slice(0, 6).map((alerta) => (
                    <span
                      key={alerta.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-2.5 py-1.5 text-[11px] font-bold text-ink-700 ring-1 ring-inset ring-coral-100"
                    >
                      {alerta.parametro?.nombre_parametro}:
                      <span className="text-coral-600">
                        {alerta.valor} {alerta.parametro?.unidad}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200/80 bg-white p-1">
            {FILTROS.map((opcion) => {
              const Icono = opcion.icono;
              const activo = filtro === opcion.clave;
              return (
                <button
                  key={opcion.clave}
                  type="button"
                  onClick={() => setFiltro(opcion.clave)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition ${
                    activo
                      ? 'bg-brand-50 text-brand-800 ring-1 ring-brand-100'
                      : 'text-ink-500 hover:text-ink-900'
                  }`}
                >
                  <Icono size={14} />
                  {opcion.etiqueta}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      activo ? 'bg-white text-brand-700' : 'bg-slate-100 text-ink-400'
                    }`}
                  >
                    {conteos[opcion.clave]}
                  </span>
                </button>
              );
            })}
          </div>

          <section className="space-y-3">
            {filtrados.length === 0 ? (
              <div className="card">
                <EmptyState
                  icono={FlaskConical}
                  titulo={
                    examenes.length === 0
                      ? 'Aún no tienes exámenes de laboratorio'
                      : 'No hay exámenes en este filtro'
                  }
                  descripcion={
                    examenes.length === 0
                      ? 'Cuando tu médico solicite un examen, aparecerá aquí y podrás ver su estado.'
                      : 'Cambia el filtro para ver otros exámenes.'
                  }
                />
              </div>
            ) : (
              filtrados.map((examen) => {
                const config = configEstadoExamen(examen.estado);
                const abierto = abiertos.has(examen.id);
                const fueraDeRango = examen.resultados.filter(
                  (resultado) => resultado.fuera_de_rango
                ).length;
                return (
                  <article key={examen.id} className="card overflow-hidden">
                    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${
                            examen.estado === 'pendiente'
                              ? 'bg-amber-50 text-amber-600 ring-amber-100'
                              : 'bg-brand-50 text-brand-700 ring-brand-100'
                          }`}
                        >
                          <FlaskConical size={19} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-sm font-extrabold text-ink-900">
                              {examen.examen?.nombre}
                            </h2>
                            <Badge {...config} />
                          </div>
                          <p className="mt-1 text-[11px] text-ink-400">
                            {fechaMedia(examen.fecha)} · Solicitó {examen.solicitante?.nombre}
                          </p>
                          {examen.estado === 'cargado' && (
                            <p className="mt-1 text-[11px] font-semibold text-ink-400">
                              {examen.resultados.length} parámetro(s)
                              {fueraDeRango > 0 && (
                                <span className="text-coral-600">
                                  {' '}
                                  · {fueraDeRango} fuera de rango
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      {examen.estado === 'cargado' && (
                        <button
                          type="button"
                          onClick={() => alternar(examen.id)}
                          className="btn-secondary btn-sm shrink-0 self-start sm:self-auto"
                          aria-expanded={abierto}
                        >
                          {abierto ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          {abierto ? 'Ocultar detalle' : 'Ver detalle'}
                        </button>
                      )}
                    </div>

                    {examen.estado === 'pendiente' && (
                      <div className="border-t border-slate-100 bg-amber-50/40 px-4 py-3.5 sm:px-5">
                        <p className="flex items-start gap-2 text-xs leading-relaxed text-amber-800">
                          <Clock3 size={14} className="mt-0.5 shrink-0" />
                          Examen pendiente de resultados. El laboratorio cargará los valores
                          próximamente y podrás consultarlos aquí.
                        </p>
                      </div>
                    )}

                    {examen.estado === 'cargado' && abierto && (
                      <div className="border-t border-slate-100">
                        {examen.resultados.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="tabla min-w-[560px]">
                              <thead>
                                <tr>
                                  <th>Parámetro</th>
                                  <th>Resultado</th>
                                  <th>Referencia</th>
                                  <th>Estado</th>
                                </tr>
                              </thead>
                              <tbody>
                                {examen.resultados.map((resultado) => (
                                  <tr
                                    key={resultado.id}
                                    className={
                                      resultado.fuera_de_rango ? 'bg-coral-50/60' : ''
                                    }
                                  >
                                    <td className="text-sm font-semibold text-ink-900">
                                      {resultado.parametro?.nombre_parametro}
                                    </td>
                                    <td
                                      className={`text-sm font-extrabold ${
                                        resultado.fuera_de_rango
                                          ? 'text-coral-600'
                                          : 'text-ink-900'
                                      }`}
                                    >
                                      {resultado.valor}
                                      {resultado.parametro?.unidad && (
                                        <span className="ml-1 text-[11px] font-bold text-ink-400">
                                          {resultado.parametro.unidad}
                                        </span>
                                      )}
                                    </td>
                                    <td className="text-xs text-ink-500">
                                      {rangoReferencia(
                                        resultado.parametro?.rango_referencia_min,
                                        resultado.parametro?.rango_referencia_max,
                                        resultado.parametro?.unidad
                                      )}
                                    </td>
                                    <td>
                                      {resultado.fuera_de_rango ? (
                                        <Badge
                                          etiqueta="Fuera de rango"
                                          clase="bg-coral-50 text-coral-600 ring-coral-200"
                                          punto="bg-coral-500"
                                        />
                                      ) : (
                                        <Badge
                                          etiqueta="Normal"
                                          clase="bg-emerald-50 text-emerald-700 ring-emerald-200"
                                          punto="bg-emerald-500"
                                        />
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p className="px-5 py-5 text-sm text-ink-400">
                            Sin resultados registrados para este examen.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>
        </>
      )}

      <div className="flex items-start gap-2.5 rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
        <Info size={15} className="mt-0.5 shrink-0 text-brand-600" />
        <p>
          Los rangos de referencia pueden variar según el laboratorio y tus antecedentes. La
          interpretación de estos resultados corresponde a tu médico tratante.
        </p>
      </div>
    </div>
  );
}
