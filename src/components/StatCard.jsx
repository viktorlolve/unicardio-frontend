import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const TONOS = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  coral: 'bg-coral-50 text-coral-600 ring-coral-100',
  amber: 'bg-amber-50 text-amber-700 ring-amber-100',
  sky: 'bg-sky-50 text-sky-700 ring-sky-100',
  violet: 'bg-violet-50 text-violet-700 ring-violet-100',
};

export default function StatCard({
  etiqueta,
  valor,
  detalle,
  icono: Icono,
  tono = 'brand',
  to,
  className = '',
}) {
  const contenido = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">
            {etiqueta}
          </p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900">{valor}</p>
        </div>
        {Icono && (
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${TONOS[tono] || TONOS.brand}`}
          >
            <Icono size={19} strokeWidth={1.9} />
          </span>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        {detalle ? (
          <p className="text-xs font-medium text-ink-500">{detalle}</p>
        ) : (
          <span />
        )}
        {to && <ArrowUpRight size={15} className="text-ink-300" />}
      </div>
    </>
  );

  const clases = `card block p-4 sm:p-5 ${className}`;

  if (to) {
    return (
      <Link to={to} className={`${clases} card-hover`}>
        {contenido}
      </Link>
    );
  }

  return <div className={clases}>{contenido}</div>;
}
