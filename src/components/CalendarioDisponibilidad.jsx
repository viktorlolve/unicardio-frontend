import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import { useFetch } from '../hooks/useFetch.js';
import { hoyISO } from '../utils/formato.js';

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function desplazarMes(mes, delta) {
  const [anio, numero] = mes.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, numero - 1 + delta, 1));
  return `${fecha.getUTCFullYear()}-${String(fecha.getUTCMonth() + 1).padStart(2, '0')}`;
}

function etiquetaMes(mes) {
  const [anio, numero] = mes.split('-').map(Number);
  return `${capitalizar(MESES[numero - 1] ?? '')} ${anio}`;
}

/** Celdas del mes con la semana iniciando en lunes (null para huecos). */
function celdasDelMes(mes) {
  const [anio, numero] = mes.split('-').map(Number);
  const primerDia = new Date(Date.UTC(anio, numero - 1, 1));
  const offset = (primerDia.getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(anio, numero, 0)).getUTCDate();
  const totalCeldas = Math.ceil((offset + total) / 7) * 7;

  const celdas = [];
  for (let indice = 0; indice < totalCeldas; indice += 1) {
    const dia = indice - offset + 1;
    if (dia < 1 || dia > total) {
      celdas.push(null);
    } else {
      celdas.push(`${mes}-${String(dia).padStart(2, '0')}`);
    }
  }
  return celdas;
}

/**
 * Calendario mensual de disponibilidad del laboratorio.
 * Solo muestra fechas y cupos restantes (sin datos de pacientes).
 * Si se pasa `onSeleccionarDia`, los días con cupo son seleccionables.
 * Con `detalle`, muestra además si un día está cerrado por día no laborable
 * o por bloqueo puntual (solo para rutas autenticadas).
 */
export default function CalendarioDisponibilidad({
  ruta = '/publico/disponibilidad-laboratorio',
  onSeleccionarDia,
  diaSeleccionado = null,
  actualizacion = 0,
  detalle = false,
  className = '',
}) {
  const hoy = hoyISO();
  const [mes, setMes] = useState(hoy.slice(0, 7));
  const rutaMes = `${ruta}?mes=${mes}${detalle ? '&detalle=1' : ''}${
    actualizacion ? `&_=${actualizacion}` : ''
  }`;
  const { datos, cargando, error, recargar } = useFetch(rutaMes);

  const disponibilidad = useMemo(() => {
    const mapa = {};
    for (const dia of datos ?? []) mapa[dia.fecha] = dia;
    return mapa;
  }, [datos]);

  const celdas = useMemo(() => celdasDelMes(mes), [mes]);
  const seleccionable = typeof onSeleccionarDia === 'function';

  return (
    <div className={`card overflow-hidden ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-linea/70 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-cat-laboratorio-bg text-cat-laboratorio ring-1 ring-inset ring-cat-laboratorio/15">
            <CalendarDays size={17} />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-cat-laboratorio">
              Disponibilidad de laboratorio
            </p>
            <p className="text-sm font-semibold text-tinta">{etiquetaMes(mes)}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {cargando && <Loader2 size={15} className="animate-spin text-cat-laboratorio/70" />}
          <button
            type="button"
            onClick={() => setMes((actual) => desplazarMes(actual, -1))}
            className="btn-icon h-9 w-9 border border-linea"
            aria-label="Mes anterior"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            onClick={() => setMes((actual) => desplazarMes(actual, 1))}
            className="btn-icon h-9 w-9 border border-linea"
            aria-label="Mes siguiente"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {DIAS_SEMANA.map((dia) => (
            <span
              key={dia}
              className="pb-1 text-[10px] font-semibold text-tinta/50"
            >
              {dia}
            </span>
          ))}

          {celdas.map((fecha, indice) => {
            if (!fecha) {
              return <span key={`vacio-${indice}`} aria-hidden="true" />;
            }

            const esPasado = fecha < hoy;
            const registro = disponibilidad[fecha];
            const sinDato = registro === undefined;
            const cupos = registro?.cupos_restantes;
            const cerrado = registro?.habilitado === false;
            const motivoCierre = registro?.motivo_cierre;
            const lleno = !sinDato && !cerrado && cupos <= 0;
            const disponible = !esPasado && !sinDato && !cerrado && cupos > 0;
            const seleccionado = diaSeleccionado === fecha;
            const numeroDia = Number(fecha.slice(8, 10));
            const puedeClic = seleccionable && disponible && !cargando;
            const etiqueta = sinDato
              ? 'Cargando disponibilidad'
              : esPasado
                ? 'Fecha pasada'
                : cerrado
                  ? motivoCierre === 'bloqueado'
                    ? 'Día bloqueado'
                    : 'Día no laborable'
                  : lleno
                    ? 'Cupo lleno'
                    : `${cupos} cupo${cupos === 1 ? '' : 's'} disponible${cupos === 1 ? '' : 's'}`;

            const claseBase =
              'flex min-h-[62px] flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center transition sm:min-h-[70px]';
            let claseEstado =
              'border-linea/70 bg-tinta/[0.03] text-tinta/50';
            if (disponible) {
              claseEstado =
                'border-cat-laboratorio/20 bg-cat-laboratorio-bg text-cat-laboratorio hover:border-cat-laboratorio/40';
            }
            if (lleno) {
              claseEstado = 'border-linea bg-linea/50 text-tinta/40';
            }
            if (cerrado && !esPasado) {
              claseEstado =
                'border-linea/80 bg-tinta/[0.04] text-tinta/45';
            }
            if (esPasado && !sinDato) {
              claseEstado = 'border-transparent bg-transparent text-tinta/25';
            }
            if (seleccionado) {
              claseEstado =
                'border-carmesi bg-carmesi text-white shadow-md shadow-tinta/15';
            }

            const contenido = (
              <>
                <span
                  className={`text-sm font-semibold leading-none sm:text-base ${
                    seleccionado ? 'text-white' : ''
                  }`}
                >
                  {numeroDia}
                </span>
                <span className="mt-1 flex items-center gap-0.5 text-[9px] font-medium leading-tight sm:text-[10px]">
                  {sinDato ? (
                    '…'
                  ) : esPasado ? (
                    '—'
                  ) : cerrado ? (
                    <span
                      className={`max-w-full text-[8px] leading-none tracking-[-0.02em] sm:text-[9px] ${
                        seleccionado ? 'text-white' : ''
                      }`}
                    >
                      {motivoCierre === 'bloqueado' ? 'Bloqueado' : 'Cerrado'}
                    </span>
                  ) : lleno ? (
                    <>
                      <X size={10} />
                      Lleno
                    </>
                  ) : (
                    <>
                      <Check size={10} />
                      {cupos} cupo{cupos === 1 ? '' : 's'}
                    </>
                  )}
                </span>
              </>
            );

            if (puedeClic) {
              return (
                <button
                  key={fecha}
                  type="button"
                  onClick={() => onSeleccionarDia(fecha, cupos)}
                  className={`${claseBase} ${claseEstado} cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-carmesi/20`}
                  title={`${fecha}: ${etiqueta}`}
                  aria-label={`${fecha}, ${etiqueta}`}
                  aria-pressed={seleccionado}
                >
                  {contenido}
                </button>
              );
            }

            return (
              <div
                key={fecha}
                className={`${claseBase} ${claseEstado}`}
                title={`${fecha}: ${etiqueta}`}
                aria-label={`${fecha}, ${etiqueta}`}
              >
                {contenido}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mt-4 flex flex-col items-start justify-between gap-2 text-xs font-medium text-alerta-clinica sm:flex-row sm:items-center">
            <span className="flex items-start gap-1.5">
              <span aria-hidden="true">⚠</span>
              {error.message || 'No se pudo cargar la disponibilidad.'}
            </span>
            <button
              type="button"
              onClick={() => recargar()}
              className="btn-secondary btn-sm"
            >
              <RefreshCw size={13} />
              Reintentar
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-linea/70 pt-3.5 text-[10px] font-medium text-tinta/60">
          <span className="inline-flex items-center gap-1.5">
            <span className="grid h-4 w-4 place-items-center rounded-md border border-cat-laboratorio/20 bg-cat-laboratorio-bg text-cat-laboratorio">
              <Check size={10} />
            </span>
            Con cupo
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="grid h-4 w-4 place-items-center rounded-md border border-linea bg-linea/50 text-tinta/40">
              <X size={10} />
            </span>
            Cupo lleno
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-4 w-4 rounded-md border border-transparent bg-transparent" />
            Día no disponible
          </span>
          {detalle && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded-md border border-linea/80 bg-tinta/[0.04]" />
              Cerrado o bloqueado
            </span>
          )}
          {seleccionable && (
            <span className="ml-auto text-tinta/50">
              Selecciona un día con cupo para agendar.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

