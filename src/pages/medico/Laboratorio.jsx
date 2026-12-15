import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  FlaskConical,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import StatCard from '../../components/StatCard.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import FormularioResultados from '../../components/laboratorio/FormularioResultados.jsx';
import SolicitarExamen from '../../components/laboratorio/SolicitarExamen.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { configEstadoExamen } from '../../data/estados.js';
import { fechaMedia, rangoReferencia } from '../../utils/formato.js';

const FILTROS = [
  { clave: 'todos', etiqueta: 'Todos', icono: FlaskConical },
  { clave: 'pendiente', etiqueta: 'Pendientes', icono: Clock3 },
  { clave: 'cargado', etiqueta: 'Cargados', icono: CheckCircle2 },
];

export default function Laboratorio() {
  const { datos, cargando, error, recargar } = useFetch('/laboratorio/examenes');
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [modalSolicitar, setModalSolicitar] = useState(false);
  const [examenCargar, setExamenCargar] = useState(null);
  const [abiertos, setAbiertos] = useState(() => new Set());

  const examenes = datos ?? [];

  const conteos = useMemo(
    () => ({
      todos: examenes.length,
      pendiente: examenes.filter((examen) => examen.estado === 'pendiente').length,
      cargado: examenes.filter((examen) => examen.estado === 'cargado').length,
      fuera: examenes.reduce(
        (total, examen) =>
          total + examen.resultados.filter((resultado) => resultado.fuera_de_rango).length,
        0
      ),
    }),
    [examenes]
  );

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return examenes
      .filter((examen) => filtro === 'todos' || examen.estado === filtro)
      .filter((examen) => {
        if (!texto) return true;
        return (
          (examen.examen?.nombre || '').toLowerCase().includes(texto) ||
          (examen.paciente?.nombre || '').toLowerCase().includes(texto)
        );
      });
  }, [examenes, filtro, busqueda]);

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
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Laboratorio clínico</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
            Exámenes y resultados
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Solicitudes de la unidad, carga de resultados y alerta automática de valores fuera
            de rango.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalSolicitar(true)}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus size={16} />
          Solicitar examen
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          etiqueta="Exámenes"
          valor={conteos.todos}
          detalle="En la unidad"
          icono={FlaskConical}
          tono="brand"
        />
        <StatCard
          etiqueta="Pendientes"
          valor={conteos.pendiente}
          detalle="Por cargar resultados"
          icono={Clock3}
          tono="amber"
        />
        <StatCard
          etiqueta="Cargados"
          valor={conteos.cargado}
          detalle="Resultados disponibles"
          icono={CheckCircle2}
          tono="sky"
        />
        <StatCard
          etiqueta="Fuera de rango"
          valor={conteos.fuera}
          detalle="Valores que requieren revisión"
          icono={AlertTriangle}
          tono="coral"
        />
      </div>

      <div className="card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar por paciente o examen…"
              className="input pl-10"
              aria-label="Buscar exámenes"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-cream-100 p-1">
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
                      ? 'bg-white text-brand-800 shadow-sm ring-1 ring-slate-200'
                      : 'text-ink-500 hover:text-ink-900'
                  }`}
                >
                  <Icono size={14} />
                  {opcion.etiqueta}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      activo ? 'bg-brand-50 text-brand-700' : 'bg-white/70 text-ink-400'
                    }`}
                  >
                    {conteos[opcion.clave]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {cargando && !datos && <Cargando filas={5} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <section className="space-y-3">
          {filtrados.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={FlaskConical}
                titulo={
                  busqueda ? 'Sin coincidencias' : 'No hay exámenes en este filtro'
                }
                descripcion={
                  busqueda
                    ? 'Pruebe con otro paciente o nombre de examen.'
                    : 'Solicite un nuevo examen para comenzar el seguimiento de laboratorio.'
                }
                accion={
                  !busqueda ? (
                    <button
                      type="button"
                      onClick={() => setModalSolicitar(true)}
                      className="btn-secondary btn-sm"
                    >
                      <Plus size={14} />
                      Solicitar examen
                    </button>
                  ) : null
                }
                compacto
              />
            </div>
          ) : (
            filtrados.map((examen) => {
              const config = configEstadoExamen(examen.estado);
              const resultadoFuera = examen.resultados.filter(
                (resultado) => resultado.fuera_de_rango
              ).length;
              const abierto = abiertos.has(examen.id);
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
                          <h3 className="text-sm font-extrabold text-ink-900">
                            {examen.examen?.nombre}
                          </h3>
                          <Badge {...config} />
                        </div>
                        <p className="mt-1 text-xs text-ink-500">
                          {examen.paciente?.id ? (
                            <Link
                              to={`/medico/pacientes/${examen.paciente.id}`}
                              className="font-bold text-ink-700 hover:text-brand-700"
                            >
                              {examen.paciente.nombre}
                            </Link>
                          ) : (
                            <span className="font-bold text-ink-700">Paciente</span>
                          )}{' '}
                          · {fechaMedia(examen.fecha)} · Solicitó {examen.solicitante?.nombre}
                        </p>
                        {examen.estado === 'cargado' && (
                          <p className="mt-1.5 text-[11px] font-semibold text-ink-400">
                            {examen.resultados.length} parámetro(s) cargado(s)
                            {resultadoFuera > 0 && (
                              <span className="text-coral-600">
                                {' '}
                                · {resultadoFuera} fuera de rango
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {examen.estado === 'pendiente' ? (
                        <button
                          type="button"
                          onClick={() => setExamenCargar(examen)}
                          className="btn-primary btn-sm"
                        >
                          <Upload size={14} />
                          Cargar resultados
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => alternar(examen.id)}
                          className="btn-secondary btn-sm"
                          aria-expanded={abierto}
                        >
                          {abierto ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          {abierto ? 'Ocultar resultados' : 'Ver resultados'}
                        </button>
                      )}
                    </div>
                  </div>

                  {examen.estado === 'pendiente' && (
                    <div className="border-t border-slate-100 bg-amber-50/40 px-5 py-3">
                      <p className="text-[11px] font-semibold text-amber-800">
                        Examen pendiente de resultados. El paciente verá el resultado cuando se
                        cargue en el sistema.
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
                                <th>Unidad</th>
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
                                  </td>
                                  <td className="text-xs text-ink-500">
                                    {resultado.parametro?.unidad || '—'}
                                  </td>
                                  <td className="text-xs text-ink-500">
                                    {rangoReferencia(
                                      resultado.parametro?.rango_referencia_min,
                                      resultado.parametro?.rango_referencia_max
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
      )}

      <p className="rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
        Los valores fuera de rango se calculan automáticamente contra la referencia de cada
        parámetro. El paciente solo visualiza sus propios exámenes.
      </p>

      <Modal
        abierto={modalSolicitar}
        onCerrar={() => setModalSolicitar(false)}
        titulo="Solicitar examen de laboratorio"
        descripcion="Seleccione el paciente y el perfil de examen. El examen quedará en estado pendiente."
      >
        <SolicitarExamen
          onCancelar={() => setModalSolicitar(false)}
          onCreado={() => {
            setModalSolicitar(false);
            recargar(true);
          }}
        />
      </Modal>

      <Modal
        abierto={Boolean(examenCargar)}
        onCerrar={() => setExamenCargar(null)}
        titulo="Cargar resultados"
        descripcion={
          examenCargar
            ? `${examenCargar.examen?.nombre} · ${examenCargar.paciente?.nombre}`
            : ''
        }
        ancho="max-w-2xl"
      >
        {examenCargar && (
          <FormularioResultados
            examen={examenCargar}
            onCancelar={() => setExamenCargar(null)}
            onGuardado={() => {
              setExamenCargar(null);
              recargar(true);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
