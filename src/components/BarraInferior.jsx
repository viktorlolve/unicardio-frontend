import { NavLink } from 'react-router-dom';
import { Heart } from 'lucide-react';

/**
 * Barra de navegación inferior para tablet y móvil.
 * Los accesos se reparten a ambos lados del botón central de menú, que
 * destaca por encima de la barra con el corazón de la marca.
 */
export default function BarraInferior({
  items = [],
  menuTo = '/paciente/menu',
  menuEtiqueta = 'Menú',
  menuAriaLabel = 'Abrir menú de páginas',
  className = '',
}) {
  const izquierda = items.slice(0, 2);
  const derecha = items.slice(2);

  const renderEnlace = (item) => {
    const Icono = item.icono;
    const insignia = item.insignia ?? 0;

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.exacto}
        className={({ isActive }) =>
          `relative flex h-16 flex-col items-center justify-center gap-0.5 px-0.5 text-[9.5px] font-semibold transition ${
            isActive ? 'text-carmesi' : 'text-tinta/50'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`grid h-8 w-10 place-items-center rounded-xl transition ${
                isActive ? 'bg-carmesi/5 text-carmesi' : 'text-tinta/50'
              }`}
            >
              <Icono size={18} strokeWidth={isActive ? 2.2 : 1.8} />
            </span>
            <span className="max-w-full truncate">{item.etiquetaCorta || item.etiqueta}</span>
            {insignia > 0 && (
              <span className="dato-clinico absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-cat-imagen px-1 text-[9px] font-medium text-white">
                {insignia}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <nav
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-linea bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden ${className}`}
      aria-label="Navegación inferior"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-stretch px-1">
        {izquierda.map(renderEnlace)}

        <NavLink
          to={menuTo}
          end
          aria-label={menuAriaLabel}
          className="group relative flex h-16 flex-col items-center justify-end pb-2"
        >
          {({ isActive }) => (
            <>
              <span
                className={`absolute -top-5 grid h-14 w-14 place-items-center rounded-full text-white ring-4 ring-white transition duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 ${
                  isActive
                    ? 'bg-carmesi-oscuro shadow-[0_12px_28px_-10px_rgba(127,14,29,0.85)]'
                    : 'bg-carmesi shadow-[0_10px_24px_-8px_rgba(127,14,29,0.7)]'
                }`}
              >
                <Heart size={23} strokeWidth={2.1} fill="currentColor" />
              </span>
              <span
                className={`text-[9.5px] font-semibold transition ${
                  isActive ? 'text-carmesi' : 'text-tinta/50 group-hover:text-tinta/70'
                }`}
              >
                {menuEtiqueta}
              </span>
            </>
          )}
        </NavLink>

        {derecha.map(renderEnlace)}
      </div>
    </nav>
  );
}
