import { useMemo } from 'react';
import {
  Activity,
  FlaskConical,
  HeartPulse,
  Layers,
  RefreshCw,
  Stethoscope,
} from 'lucide-react';
import { useFetch } from '../hooks/useFetch.js';

const CATEGORIAS = [
  {
    clave: 'consulta',
    etiqueta: 'Consultas',
    descripcion: 'Evaluación cardiológica y seguimiento clínico.',
    icono: Stethoscope,
    clase: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/15',
    borde: 'border-l-cat-consulta',
  },
  {
    clave: 'laboratorio',
    etiqueta: 'Laboratorio',
    descripcion: 'Exámenes de sangre y perfil clínico.',
    icono: FlaskConical,
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/15',
    borde: 'border-l-cat-laboratorio',
  },
  {
    clave: 'imagen',
    etiqueta: 'Imagen',
    descripcion: 'Estudios de imagen cardiovascular.',
    icono: HeartPulse,
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/15',
    borde: 'border-l-cat-imagen',
  },
  {
    clave: 'biometria',
    etiqueta: 'Biometría',
    descripcion: 'Composición corporal y medidas de bioimpedancia.',
    icono: Activity,
    clase: 'bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/15',
    borde: 'border-l-cat-biometria',
  },
  {
    clave: 'otro',
    etiqueta: 'Otros servicios',
    descripcion: 'Otros procedimientos y atenciones de la unidad.',
    icono: Layers,
    clase: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/15',
    borde: 'border-l-cat-otro',
  },
];

export function formatearPrecio(precio) {
  if (precio === null || precio === undefined || precio === '') return 'Consultar';
  const numero = Number(precio);
  if (!Number.isFinite(numero)) return 'Consultar';
  return `$${numero.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Tabla pública de precios agrupada por categoría.
 * Consume `/publico/precios` (solo nombre, categoría y precio).
 */
export default function TablaPrecios({ className = '' }) {
  const { datos, cargando, error, recargar } = useFetch('/publico/precios');

  const grupos = useMemo(() => {
    const lista = Array.isArray(datos) ? datos : [];
    return CATEGORIAS.map((categoria) => ({
      ...categoria,
      items: lista.filter((item) => (item.categoria ?? 'otro') === categoria.clave),
    })).filter((grupo) => grupo.items.length > 0);
  }, [datos]);

  if (cargando && !datos) {
    return (
      <div className={`grid gap-4 md:grid-cols-2 ${className}`} aria-label="Cargando precios">
        {Array.from({ length: 3 }).map((_, indice) => (
          <div key={indice} className="card space-y-3 p-5">
            <div className="skeleton h-9 w-40" />
            <div className="skeleton h-3.5 w-full" />
            <div className="skeleton h-3.5 w-4/5" />
            <div className="skeleton h-3.5 w-3/5" />
          </div>
        ))}
      </div>
    );
  }

  if (error && !datos) {
    return (
      <div className={`card flex flex-col items-center gap-3 p-8 text-center ${className}`}>
        <Activity size={22} className="text-tinta/40" />
        <p className="text-sm text-tinta/60">
          {error.message || 'No se pudieron cargar los precios.'}
        </p>
        <button type="button" onClick={() => recargar()} className="btn-secondary btn-sm">
          <RefreshCw size={13} />
          Reintentar
        </button>
      </div>
    );
  }

  if (!grupos.length) {
    return (
      <div className={`card p-8 text-center text-sm text-tinta/60 ${className}`}>
        Los precios estarán disponibles próximamente.
      </div>
    );
  }

  return (
    <div className={`grid gap-4 md:grid-cols-2 ${className}`}>
      {grupos.map((grupo) => {
        const Icono = grupo.icono;
        return (
          <article
            key={grupo.clave}
            className={`card overflow-hidden border-l-4 ${grupo.borde}`}
          >
            <header className="flex items-center gap-3 border-b border-linea/70 px-5 py-4">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${grupo.clase}`}
              >
                <Icono size={18} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-tinta">{grupo.etiqueta}</h3>
                <p className="text-[11px] text-tinta/50">{grupo.descripcion}</p>
              </div>
            </header>
            <ul className="divide-y divide-linea/60">
              {grupo.items.map((item, indice) => (
                <li
                  key={`${item.nombre}-${indice}`}
                  className="flex items-center justify-between gap-4 px-5 py-2.5"
                >
                  <span className="min-w-0 text-sm font-medium text-tinta/80">{item.nombre}</span>
                  <span
                    className={`shrink-0 text-right text-sm font-medium ${
                      item.precio === null || item.precio === undefined
                        ? 'text-tinta/50'
                        : 'dato-clinico text-tinta'
                    }`}
                  >
                    {formatearPrecio(item.precio)}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
