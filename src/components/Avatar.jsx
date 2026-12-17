import { iniciales } from '../utils/formato.js';

const PALETAS = [
  'bg-cat-consulta-bg text-cat-consulta',
  'bg-cat-laboratorio-bg text-cat-laboratorio',
  'bg-cat-imagen-bg text-cat-imagen',
  'bg-cat-otro-bg text-cat-otro',
];

const TAMANOS = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-xl',
};

export default function Avatar({ nombre = '', tamano = 'md', className = '' }) {
  const indice =
    [...nombre].reduce((total, caracter) => total + caracter.charCodeAt(0), 0) %
    PALETAS.length;

  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full font-semibold ring-2 ring-white ${PALETAS[indice]} ${TAMANOS[tamano]} ${className}`}
      aria-hidden="true"
      title={nombre}
    >
      {iniciales(nombre)}
    </span>
  );
}
