import { fechaCorta } from '../utils/formato.js';

const ANCHO = 340;
const ALTO = 150;
const PAD = { izquierda: 46, derecha: 14, arriba: 14, abajo: 26 };

/**
 * Gráfica de tendencia en SVG puro (sin librerías externas).
 * `datos` = [{ fecha, valor }]. El color debe ser el acento de la categoría.
 */
export default function GraficoTendencia({
  titulo,
  unidad = '',
  datos = [],
  color = 'var(--color-cat-biometria)',
}) {
  const puntos = datos
    .map((punto) => ({
      fecha: punto.fecha,
      valor: Number(punto.valor),
    }))
    .filter((punto) => punto.fecha && Number.isFinite(punto.valor))
    .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));

  const etiqueta = `${titulo}${unidad ? ` (${unidad})` : ''}`;

  if (!puntos.length) {
    return (
      <article className="card p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-tinta">{titulo}</h3>
        <p className="mt-6 text-center text-xs text-tinta/45">
          Sin mediciones registradas todavía.
        </p>
      </article>
    );
  }

  const valores = puntos.map((punto) => punto.valor);
  let minimo = Math.min(...valores);
  let maximo = Math.max(...valores);
  if (minimo === maximo) {
    const margen = Math.abs(minimo) * 0.1 || 1;
    minimo -= margen;
    maximo += margen;
  } else {
    const margen = (maximo - minimo) * 0.15;
    minimo -= margen;
    maximo += margen;
  }

  const anchoPlot = ANCHO - PAD.izquierda - PAD.derecha;
  const altoPlot = ALTO - PAD.arriba - PAD.abajo;
  const x = (indice) =>
    puntos.length === 1
      ? PAD.izquierda + anchoPlot / 2
      : PAD.izquierda + (indice / (puntos.length - 1)) * anchoPlot;
  const y = (valor) =>
    PAD.arriba + altoPlot - ((valor - minimo) / (maximo - minimo)) * altoPlot;

  const coordenadas = puntos.map((punto, indice) => [x(indice), y(punto.valor)]);
  const trazo = coordenadas
    .map(
      ([cx, cy], indice) =>
        `${indice === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${cy.toFixed(1)}`
    )
    .join(' ');

  const marcasY = [0, 0.5, 1].map((fraccion) => ({
    fy: PAD.arriba + altoPlot * fraccion,
    valor: maximo - (maximo - minimo) * fraccion,
  }));

  return (
    <article className="card p-4 sm:p-5">
      <header className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-tinta">{titulo}</h3>
        <span className="text-[10px] font-medium text-tinta/50">
          {puntos.length} toma(s){unidad ? ` · ${unidad}` : ''}
        </span>
      </header>
      <svg
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        className="mt-2 h-auto w-full"
        role="img"
        aria-label={`Tendencia de ${etiqueta}`}
      >
        {marcasY.map((marca, indice) => (
          <g key={indice}>
            <line
              x1={PAD.izquierda}
              y1={marca.fy}
              x2={ANCHO - PAD.derecha}
              y2={marca.fy}
              stroke="var(--color-linea)"
              strokeDasharray="3 4"
            />
            <text
              x={PAD.izquierda - 6}
              y={marca.fy + 3}
              textAnchor="end"
              fontSize="9"
              fill="rgba(33, 26, 27, 0.5)"
              className="dato-clinico"
            >
              {marca.valor.toFixed(1)}
            </text>
          </g>
        ))}

        {puntos.length > 1 && (
          <path
            d={trazo}
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coordenadas.map(([cx, cy], indice) => (
          <circle
            key={`${puntos[indice].fecha}-${indice}`}
            cx={cx}
            cy={cy}
            r="3.2"
            fill="#ffffff"
            stroke={color}
            strokeWidth="2"
          >
            <title>{`${puntos[indice].fecha}: ${puntos[indice].valor}${unidad ? ` ${unidad}` : ''}`}</title>
          </circle>
        ))}

        <text
          x={PAD.izquierda}
          y={ALTO - 7}
          fontSize="9"
          fill="rgba(33, 26, 27, 0.5)"
        >
          {fechaCorta(puntos[0].fecha)}
        </text>
        {puntos.length > 1 && (
          <text
            x={ANCHO - PAD.derecha}
            y={ALTO - 7}
            textAnchor="end"
            fontSize="9"
            fill="rgba(33, 26, 27, 0.5)"
          >
            {fechaCorta(puntos[puntos.length - 1].fecha)}
          </text>
        )}
      </svg>
    </article>
  );
}
