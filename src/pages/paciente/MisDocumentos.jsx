import { useMemo, useState } from 'react';
import { Download, FileText, Search, ShieldCheck } from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { configTipoDocumento } from '../../data/estados.js';
import { fechaMedia } from '../../utils/formato.js';

const FILTROS = [
  { clave: 'todos', etiqueta: 'Todos' },
  { clave: 'receta', etiqueta: 'Recetas' },
  { clave: 'orden_medica', etiqueta: 'Órdenes' },
  { clave: 'referencia', etiqueta: 'Referencias' },
  { clave: 'otro', etiqueta: 'Otros' },
];

export default function MisDocumentos() {
  const { datos, cargando, error, recargar } = useFetch('/documentos');
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  const documentos = datos ?? [];

  const conteos = useMemo(() => {
    const base = { todos: documentos.length };
    for (const documento of documentos) {
      base[documento.tipo] = (base[documento.tipo] || 0) + 1;
    }
    return base;
  }, [documentos]);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return documentos
      .filter((documento) => filtro === 'todos' || documento.tipo === filtro)
      .filter((documento) => {
        if (!texto) return true;
        return (
          documento.nombre_archivo.toLowerCase().includes(texto) ||
          (documento.subido_por_nombre || '').toLowerCase().includes(texto)
        );
      });
  }, [documentos, filtro, busqueda]);

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Mi expediente</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
          Mis documentos
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-500">
          Recetas, órdenes médicas, referencias y otros documentos cargados por tu médico tratante.
        </p>
      </header>

      <div className="card p-3 sm:p-4">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar documento…"
              className="input pl-10"
              aria-label="Buscar documentos"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-cream-100 p-1">
            {FILTROS.map((opcion) => {
              const activo = filtro === opcion.clave;
              const total = conteos[opcion.clave] ?? 0;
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
                  {opcion.etiqueta}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      activo ? 'bg-brand-50 text-brand-700' : 'bg-white/70 text-ink-400'
                    }`}
                  >
                    {total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {cargando && !datos && <Cargando filas={4} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <section>
          {filtrados.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={FileText}
                titulo={busqueda ? 'Sin coincidencias' : 'No hay documentos en este filtro'}
                descripcion={
                  busqueda
                    ? 'Pruebe con otro nombre de archivo.'
                    : 'Los documentos que cargue tu médico aparecerán aquí automáticamente.'
                }
                compacto
              />
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtrados.map((documento) => {
                const config = configTipoDocumento(documento.tipo);
                return (
                  <article key={documento.id} className="card card-hover p-4">
                    <div className="flex items-start gap-3">
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${config.clase}`}
                      >
                        <FileText size={19} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-bold leading-snug text-ink-900">
                          {documento.nombre_archivo}
                        </p>
                        <p className="mt-1 text-[11px] text-ink-400">
                          {fechaMedia(documento.fecha)} · {documento.subido_por_nombre}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <Badge {...config} />
                          {documento.url ? (
                            <a
                              href={documento.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:text-brand-900"
                            >
                              <Download size={12} />
                              Abrir documento
                            </a>
                          ) : (
                            <span className="text-[10px] font-medium text-ink-400">
                              Archivo no adjunto en la demo
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      <div className="flex items-start gap-2.5 rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand-600" />
        <p>
          Tus documentos clínicos son privados. En producción se almacenan de forma cifrada y
          se entregan mediante enlaces firmados de corta duración; solo tú y tu médico tratante
          tienen acceso.
        </p>
      </div>
    </div>
  );
}
