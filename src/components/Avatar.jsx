import { iniciales } from '../utils/formato.js';

const PALETAS = [
  'bg-brand-100 text-brand-800',
  'bg-coral-100 text-coral-600',
  'bg-amber-100 text-amber-800',
  'bg-sky-100 text-sky-800',
  'bg-violet-100 text-violet-800',
  'bg-teal-100 text-teal-800',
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
      className={`inline-grid shrink-0 place-items-center rounded-full font-bold ring-2 ring-white ${PALETAS[indice]} ${TAMANOS[tamano]} ${className}`}
      aria-hidden="true"
      title={nombre}
    >
      {iniciales(nombre)}
    </span>
  );
}
