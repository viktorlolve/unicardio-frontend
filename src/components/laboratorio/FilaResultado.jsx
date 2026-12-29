import { ArrowDown, ArrowUp } from 'lucide-react';
import { rangoReferencia } from '../../utils/formato.js';

/** '11.2' -> 11.2; null si no es numérico. */
function aNumero(valor) {
  const texto = String(valor ?? '').trim().replace(',', '.');
  if (!texto) return null;
  const numero = Number(texto);
  return Number.isNaN(numero) ? null : numero;
}

/**
 * Fila compacta para un resultado de laboratorio: valor destacado (con su
 * unidad al lado, no en una columna aparte), dirección del valor fuera de
 * rango (↑ alto / ↓ bajo) y una mini barra que ubica el valor dentro del
 * rango de referencia — inspirado en tarjetas de resultados de laboratorio,
 * pero condensado en una fila para que quepan muchos parámetros sin tanto
 * scroll.
 */
export default function FilaResultado({ resultado }) {
  const parametro = resultado.parametro ?? {};
  const unidad = parametro.unidad ?? '';
  const min = parametro.rango_referencia_min ?? null;
  const max = parametro.rango_referencia_max ?? null;
  const fuera = Boolean(resultado.fuera_de_rango);
  const valorNum = aNumero(resultado.valor);

  let direccion = null;
  if (fuera && valorNum !== null) {
    direccion = max !== null && max !== undefined && valorNum > max ? 'alto' : 'bajo';
  }

  const hayBarra = valorNum !== null && min !== null && max !== null && max > min;
  const porcentaje = hayBarra
    ? Math.min(100, Math.max(0, ((valorNum - min) / (max - min)) * 100))
    : null;

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 transition hover:bg-papel sm:gap-4 sm:px-5">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-tinta">{parametro.nombre_parametro}</p>
        <p className="dato-clinico mt-0.5 text-[11px] text-tinta/45">
          Ref. {rangoReferencia(min, max, unidad)}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <div className="text-right">
          <p className="flex items-baseline justify-end gap-1">
            <span
              className={`dato-clinico text-lg font-semibold sm:text-xl ${
                fuera ? 'text-alerta-clinica' : 'text-tinta'
              }`}
            >
              {resultado.valor}
            </span>
            {unidad && <span className="text-[11px] font-medium text-tinta/45">{unidad}</span>}
          </p>
          {direccion && (
            <p className="mt-0.5 flex items-center justify-end gap-0.5 text-[10px] font-semibold uppercase tracking-wide text-alerta-clinica">
              {direccion === 'alto' ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
              {direccion === 'alto' ? 'Alto' : 'Bajo'}
            </p>
          )}
        </div>

        {hayBarra && (
          <div className="hidden w-16 shrink-0 sm:block" aria-hidden="true">
            <div className="relative h-1.5 rounded-full bg-linea">
              <span
                className={`absolute top-1/2 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                  fuera ? 'bg-alerta-clinica' : 'bg-cat-laboratorio'
                }`}
                style={{ left: `${porcentaje}%`, transform: 'translate(-50%, -50%)' }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}