import { useEffect, useMemo, useState } from 'react';
import {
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
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Mis resultados
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta/60">
          Resultados de los exámenes solicitados por tu médico. Los valores fuera de rango se
          marcan automáticamente para tu seguimiento.
        </p>
      </header>

      {cargando && !datos && <Cargando filas={4} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <>
          {alertas.length > 0 && (
            <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:p-6">
              <span
                className="mt-0.5 shrink-0 text-base leading-none text-alerta-clinica"
                aria-hidden="true"
              >
                ⚠
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-tinta">
                  {alertas.length} valor(es) fuera del rango de referencia
                </p>
                <p className="mt-1 text-xs leading-relaxed text-tinta/60">
                  Comparte estos resultados con tu médico en la próxima consulta. No ajustes
                  medicamentos por tu cuenta.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {alertas.slice(0, 6).map((alerta) => (
                    <span
                      key={alerta.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-papel px-2.5 py-1.5 text-[11px] font-medium text-tinta/75 ring-1 ring-inset ring-linea"
                    >
                      {alerta.parametro?.nombre_parametro}:
                      <span className="dato-clinico font-medium text-alerta-clinica">
                        {alerta.valor} {alerta.parametro?.unidad}
                      </span>
                      <span className="text-alerta-clinica" aria-hidden="true">
                        ⚠
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-linea bg-white p-1">
            {FILTROS.map((opcion) => {
              const Icono = opcion.icono;
              const activo = filtro === opcion.clave;
              return (
                <button
                  key={opcion.clave}
                  type="button"
                  onClick={() => setFiltro(opcion.clave)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    activo
                      ? 'bg-carmesi/5 text-carmesi ring-1 ring-carmesi/10'
                      : 'text-tinta/60 hover:text-tinta'
                  }`}
                >
                  <Icono size={14} />
                  {opcion.etiqueta}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      activo ? 'bg-white text-carmesi' : 'bg-linea/50 text-tinta/50'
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
                  <article
                    key={examen.id}
                    className="card overflow-hidden border-l-4 border-l-cat-laboratorio"
                  >
                    <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-laboratorio-bg text-cat-laboratorio ring-1 ring-inset ring-cat-laboratorio/15">
                          <FlaskConical size={18} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-sm font-semibold text-tinta">
                              {examen.examen?.nombre}
                            </h2>
                            <Badge {...config} />
                          </div>
                          <p className="mt-1 text-[11px] text-tinta/50">
                            {fechaMedia(examen.fecha)} · Solicitó {examen.solicitante?.nombre}
                          </p>
                          {examen.estado === 'cargado' && (
                            <p className="mt-1 text-[11px] font-medium text-tinta/50">
                              {examen.resultados.length} parámetro(s)
                              {fueraDeRango > 0 && (
                                <span className="text-alerta-clinica">
                                  {' '}
                                  · {fueraDeRango} fuera de rango{' '}
                                  <span aria-hidden="true">⚠</span>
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
                      <div className="border-t border-linea/70 bg-papel px-5 py-3.5 sm:px-6">
                        <p className="flex items-start gap-2 text-xs leading-relaxed text-tinta/60">
                          <Clock3 size={14} className="mt-0.5 shrink-0 text-tinta/45" />
                          Examen pendiente de resultados. El laboratorio cargará los valores
                          próximamente y podrás consultarlos aquí.
                        </p>
                      </div>
                    )}

                    {examen.estado === 'cargado' && abierto && (
                      <div className="border-t border-linea/70">
                        {examen.resultados.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="tabla min-w-[520px]">
                              <thead>
                                <tr>
                                  <th>Parámetro</th>
                                  <th className="text-right">Resultado</th>
                                  <th className="text-right">Referencia</th>
                                </tr>
                              </thead>
                              <tbody>
                                {examen.resultados.map((resultado) => (
                                  <tr key={resultado.id}>
                                    <td className="text-sm font-medium text-tinta">
                                      {resultado.parametro?.nombre_parametro}
                                    </td>
                                    <td className="text-right">
                                      <span
                                        className={`dato-clinico text-sm font-medium ${
                                          resultado.fuera_de_rango
                                            ? 'text-alerta-clinica'
                                            : 'text-tinta'
                                        }`}
                                      >
                                        {resultado.valor}
                                      </span>
                                      {resultado.parametro?.unidad && (
                                        <span className="ml-1 text-[11px] font-medium text-tinta/50">
                                          {resultado.parametro.unidad}
                                        </span>
                                      )}
                                      {resultado.fuera_de_rango && (
                                        <span
                                          className="ml-1.5 text-sm text-alerta-clinica"
                                          aria-label="Fuera de rango"
                                        >
                                          ⚠
                                        </span>
                                      )}
                                    </td>
                                    <td className="dato-clinico text-right text-xs text-tinta/60">
                                      {rangoReferencia(
                                        resultado.parametro?.rango_referencia_min,
                                        resultado.parametro?.rango_referencia_max,
                                        resultado.parametro?.unidad
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p className="px-5 py-5 text-sm text-tinta/50">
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

      <div className="flex items-start gap-2.5 rounded-xl bg-linea/45 px-4 py-3 text-[11px] leading-relaxed text-tinta/60">
        <Info size={15} className="mt-0.5 shrink-0 text-tinta/45" />
        <p>
          Los rangos de referencia pueden variar según el laboratorio y tus antecedentes. La
          interpretación de estos resultados corresponde a tu médico tratante.
        </p>
      </div>
    </div>
  );
}
