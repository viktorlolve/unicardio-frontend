import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  FileHeart,
  FlaskConical,
  ScanHeart,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import StatCard from '../../components/StatCard.jsx';
import HistorialTimeline, {
  configCategoria,
} from '../../components/estudios/HistorialTimeline.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';

const FILTROS = [
  { clave: 'todos', etiqueta: 'Todos', icono: FileHeart },
  { clave: 'laboratorio', etiqueta: 'Laboratorio', icono: FlaskConical },
  { clave: 'imagen', etiqueta: 'Imagen', icono: ScanHeart },
  { clave: 'consulta', etiqueta: 'Consultas', icono: Stethoscope },
  { clave: 'otro', etiqueta: 'Otros', icono: FileHeart },
];

export default function MisEstudios() {
  const { datos, cargando, error, recargar } = useFetch('/estudios', {
    intervalo: 30000,
  });
  const [filtro, setFiltro] = useState('todos');

  const estudios = useMemo(() => datos ?? [], [datos]);

  const conteos = useMemo(() => {
    const base = { todos: estudios.length };
    for (const estudio of estudios) {
      const categoria = estudio.tipo?.categoria ?? 'otro';
      base[categoria] = (base[categoria] ?? 0) + 1;
    }
    return base;
  }, [estudios]);

  const filtrados = useMemo(
    () =>
      estudios.filter((estudio) => {
        if (filtro === 'todos') return true;
        return (estudio.tipo?.categoria ?? 'otro') === filtro;
      }),
    [estudios, filtro]
  );

  const cargados = estudios.filter((estudio) => estudio.estado === 'cargado').length;
  const pendientes = estudios.filter((estudio) => estudio.estado === 'pendiente').length;

  if (cargando && !datos) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-8 w-52" />
        <Cargando filas={5} />
      </div>
    );
  }

  if (error && !datos) {
    return <ErrorEstado error={error} onReintentar={recargar} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">Mi historial</p>
        <h1 className="mt-1 text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
          Mis estudios
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Consultas, laboratorio e imagen que la unidad ha compartido con usted.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          etiqueta="Estudios disponibles"
          valor={estudios.length}
          icono={FileHeart}
          tono="brand"
        />
        <StatCard
          etiqueta="Con resultados"
          valor={cargados}
          icono={CheckCircle2}
          tono="violet"
        />
        <StatCard
          etiqueta="Pendientes"
          valor={pendientes}
          icono={Clock3}
          tono="amber"
        />
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1">
        {FILTROS.map((item) => {
          const Icono = item.icono;
          const activo = filtro === item.clave;
          const conteo = conteos[item.clave] ?? 0;
          return (
            <button
              key={item.clave}
              type="button"
              onClick={() => setFiltro(item.clave)}
              className={`tab flex-1 justify-center px-3 py-2 text-xs sm:text-sm ${
                activo ? 'tab-activo' : ''
              }`}
            >
              <Icono size={14} />
              {item.etiqueta}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                  activo ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-ink-400'
                }`}
              >
                {conteo}
              </span>
            </button>
          );
        })}
      </div>

      <HistorialTimeline estudios={filtrados} />

      <p className="flex items-start gap-2 rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
        <ShieldCheck size={14} className="mt-0.5 shrink-0" />
        Solo se muestran los estudios que su médico marcó como visibles. Si espera un
        resultado y no aparece, consulte en su próxima cita.
      </p>

      {filtrosVacios(filtro, estudios) && (
        <p className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 px-4 py-3 text-xs text-ink-400">
          <span>{configCategoria(filtro).etiqueta}</span>
          Aún no tiene estudios de esta categoría.
        </p>
      )}
    </div>
  );
}

function filtrosVacios(filtro, estudios) {
  if (filtro === 'todos') return false;
  return !estudios.some((estudio) => (estudio.tipo?.categoria ?? 'otro') === filtro);
}
