import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ESTILOS = {
  exito: {
    icono: CheckCircle2,
    caja: 'border-linea bg-white text-tinta',
    iconoClase: 'text-cat-consulta',
  },
  error: {
    icono: null,
    caja: 'border-linea bg-white text-tinta',
    iconoClase: 'text-alerta-clinica',
  },
  info: {
    icono: Info,
    caja: 'border-linea bg-white text-tinta',
    iconoClase: 'text-tinta/50',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const temporizadores = useRef(new Map());

  const cerrar = useCallback((id) => {
    setToasts((actuales) => actuales.filter((toast) => toast.id !== id));
    const timer = temporizadores.current.get(id);
    if (timer) {
      clearTimeout(timer);
      temporizadores.current.delete(id);
    }
  }, []);

  const notificar = useCallback(
    (mensaje, tipo = 'exito') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setToasts((actuales) => [...actuales, { id, mensaje, tipo }]);
      const timer = setTimeout(() => cerrar(id), 4200);
      temporizadores.current.set(id, timer);
    },
    [cerrar]
  );

  useEffect(
    () => () => {
      for (const timer of temporizadores.current.values()) clearTimeout(timer);
    },
    []
  );

  const valor = useMemo(() => ({ notificar }), [notificar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3 sm:inset-x-auto sm:right-5 sm:top-5 sm:items-end">
        {toasts.map((toast) => {
          const estilo = ESTILOS[toast.tipo] || ESTILOS.info;
          const Icono = estilo.icono;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-[0_18px_40px_-24px_rgba(17,43,40,0.5)] ${estilo.caja} animar-entrada`}
              role="status"
            >
              {Icono ? (
                <Icono size={18} className={`mt-0.5 shrink-0 ${estilo.iconoClase}`} />
              ) : (
                <span className={`mt-0.5 shrink-0 text-base leading-none ${estilo.iconoClase}`} aria-hidden="true">
                  ⚠
                </span>
              )}
              <p className="flex-1 text-sm font-medium leading-snug">{toast.mensaje}</p>
              <button
                type="button"
                onClick={() => cerrar(toast.id)}
                className="rounded-lg p-1 text-tinta/40 transition hover:bg-linea/50 hover:text-tinta/70"
                aria-label="Cerrar notificación"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error('useToast debe usarse dentro de ToastProvider.');
  return contexto;
}
