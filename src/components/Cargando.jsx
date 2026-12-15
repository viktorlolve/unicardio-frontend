import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';

export function Cargando({ filas = 4, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`} aria-label="Cargando">
      {Array.from({ length: filas }).map((_, indice) => (
        <div key={indice} className="card flex items-center gap-4 p-4">
          <div className="skeleton h-11 w-11 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3.5 w-2/5" />
            <div className="skeleton h-3 w-3/5" />
          </div>
          <div className="skeleton hidden h-8 w-24 rounded-xl sm:block" />
        </div>
      ))}
    </div>
  );
}

export function CargandoPantalla({ mensaje = 'Cargando información segura…' }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-cream-50 px-6 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-900 text-white shadow-xl shadow-brand-950/20">
        <Loader2 size={24} className="animate-spin" />
      </div>
      <p className="text-sm font-semibold text-ink-500">{mensaje}</p>
    </div>
  );
}

export function ErrorEstado({ error, onReintentar, compacto = false }) {
  return (
    <div
      className={`card flex flex-col items-center justify-center gap-4 border-red-100 text-center ${
        compacto ? 'p-6' : 'p-10'
      }`}
    >
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-red-500">
        <AlertTriangle size={22} />
      </span>
      <div>
        <h3 className="text-sm font-extrabold text-ink-900">No pudimos cargar la información</h3>
        <p className="mt-1 max-w-md text-sm text-ink-500">
          {error?.message || 'Intente nuevamente en unos segundos.'}
        </p>
      </div>
      {onReintentar && (
        <button type="button" onClick={() => onReintentar()} className="btn-secondary btn-sm">
          <RefreshCw size={14} />
          Reintentar
        </button>
      )}
    </div>
  );
}
