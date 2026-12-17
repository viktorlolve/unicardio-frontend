import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const TONOS = {
  brand: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/15',
  consulta: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/15',
  laboratorio: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/15',
  imagen: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/15',
  otro: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/15',
};

export default function StatCard({
  etiqueta,
  valor,
  detalle,
  icono: Icono,
  tono = 'consulta',
  to,
  className = '',
}) {
  const contenido = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-tinta/55">{etiqueta}</p>
          <p className="dato-clinico mt-1.5 text-2xl font-medium tracking-tight text-tinta">
            {valor}
          </p>
        </div>
        {Icono && (
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ring-1 ring-inset ${
              TONOS[tono] || TONOS.consulta
            }`}
          >
            <Icono size={16} strokeWidth={1.9} />
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        {detalle ? <p className="text-[11px] font-medium text-tinta/55">{detalle}</p> : <span />}
        {to && <ArrowUpRight size={14} className="text-tinta/35" />}
      </div>
    </>
  );

  const clases = `card block p-3.5 ${className}`;

  if (to) {
    return (
      <Link to={to} className={`${clases} card-hover`}>
        {contenido}
      </Link>
    );
  }

  return <div className={clases}>{contenido}</div>;
}
