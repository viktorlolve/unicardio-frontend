/**
 * Barra inferior genérica, no bloqueante (no usa overlay ni modal).
 * Se reutiliza para el opt-in de notificaciones push y el banner de cookies.
 */
export default function BarraAvisoInferior({
  abierto = false,
  fija = true,
  className = '',
  etiqueta,
  children,
}) {
  if (!abierto) return null;

  const contenido = (
    <div
      role="region"
      aria-label={etiqueta}
      className={`barra-inferior pointer-events-auto w-full max-w-xl rounded-2xl border border-linea bg-white px-4 py-3.5 shadow-[0_18px_45px_-18px_rgba(33,26,27,0.45)] sm:px-5 ${
        fija ? '' : className
      }`}
    >
      {children}
    </div>
  );

  if (!fija) return contenido;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-3 sm:bottom-4 sm:px-4 ${className}`}
    >
      {contenido}
    </div>
  );
}
