import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function Modal({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  children,
  pie,
  ancho = 'max-w-lg',
}) {
  useEffect(() => {
    if (!abierto) return undefined;

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const alPresionar = (evento) => {
      if (evento.key === 'Escape') onCerrar?.();
    };
    window.addEventListener('keydown', alPresionar);

    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener('keydown', alPresionar);
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return createPortal(
    (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
      >
        <button
          type="button"
          className="absolute inset-0 cursor-default bg-tinta/45 backdrop-blur-[2px]"
          onClick={onCerrar}
          aria-label="Cerrar"
        />
        <div
          className={`relative flex max-h-[92dvh] w-full ${ancho} flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl animar-entrada sm:rounded-3xl`}
        >
          <div className="flex items-start gap-4 border-b border-linea/70 px-5 py-4 sm:px-6">
            <div className="min-w-0 flex-1">
              {titulo && (
                <h3 className="text-base font-semibold text-tinta sm:text-lg">{titulo}</h3>
              )}
              {descripcion && (
                <p className="mt-1 text-sm leading-snug text-tinta/60">{descripcion}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onCerrar}
              className="btn-icon -mr-1 h-9 w-9 shrink-0"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

          {pie && (
            <div className="border-t border-linea/70 bg-papel/60 px-5 py-4 sm:px-6">
              {pie}
            </div>
          )}
        </div>
      </div>
    ),
    document.body
  );
}
