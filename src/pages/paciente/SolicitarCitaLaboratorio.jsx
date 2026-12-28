import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FlaskConical,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import CalendarioDisponibilidad from '../../components/CalendarioDisponibilidad.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { configEstadoCita } from '../../data/estados.js';
import {
  diaNumeroYMD,
  diaSemanaYMD,
  fechaCalendario,
  fechaInput,
  mesCortoYMD,
  hoyISO,
} from '../../utils/formato.js';

export default function SolicitarCitaLaboratorio() {
  const [diaSeleccionado, setDiaSeleccionado] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmacion, setConfirmacion] = useState(null);
  const [errorCupo, setErrorCupo] = useState(null);
  const [errorGeneral, setErrorGeneral] = useState('');
  const [actualizacion, setActualizacion] = useState(0);

  const {
    datos: misCitas,
    recargar: recargarMias,
  } = useFetch('/citas-laboratorio/mias', { intervalo: 30000 });

  const proximas = useMemo(() => {
    const hoy = hoyISO();
    return (misCitas ?? [])
      .filter((cita) => cita.estado === 'confirmada' && fechaInput(cita.fecha) >= hoy)
      .slice()
      .sort((a, b) => fechaInput(a.fecha).localeCompare(fechaInput(b.fecha)));
  }, [misCitas]);

  const seleccionarDia = (fecha) => {
    setDiaSeleccionado(fecha);
    setErrorCupo(null);
    setErrorGeneral('');
    setConfirmacion(null);
  };

  const confirmar = async () => {
    if (!diaSeleccionado || enviando) return;
    setEnviando(true);
    setErrorCupo(null);
    setErrorGeneral('');
    setConfirmacion(null);
    const fechaElegida = diaSeleccionado;
    try {
      const datos = await api('/citas-laboratorio', {
        method: 'POST',
        body: { fecha: fechaElegida },
      });
      setConfirmacion({
        fecha: fechaElegida,
        mensaje: datos?.mensaje || 'Cita de laboratorio confirmada.',
        cuposRestantes: datos?.cupos_restantes,
      });
      setDiaSeleccionado(null);
      setActualizacion((valor) => valor + 1);
      recargarMias(true);
    } catch (err) {
      if (err.status === 409) {
        const detalles =
          err.detalles && typeof err.detalles === 'object' && !Array.isArray(err.detalles)
            ? err.detalles
            : {};
        setErrorCupo({
          mensaje: err.message,
          proximo: detalles.proximo_dia_con_cupo ?? null,
          motivo: detalles.motivo ?? null,
        });
        setDiaSeleccionado(null);
        setActualizacion((valor) => valor + 1);
        recargarMias(true);
      } else {
        setErrorGeneral(err.message);
      }
    } finally {
      setEnviando(false);
    }
  };

  const elegirProximo = () => {
    if (!errorCupo?.proximo) return;
    setDiaSeleccionado(errorCupo.proximo);
    setErrorCupo(null);
    setErrorGeneral('');
    setConfirmacion(null);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Laboratorio clínico</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
            Solicitar cita de laboratorio
          </h1>
          <p className="mt-1 text-sm text-tinta/60">
            Elige un día con cupo disponible. La cita se confirma automáticamente al instante.
          </p>
        </div>
        <Link to="/paciente/citas" className="btn-secondary self-start sm:self-auto">
          <CalendarDays size={16} />
          Ver mis citas
        </Link>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <CalendarioDisponibilidad
          ruta="/citas-laboratorio/disponibilidad"
          onSeleccionarDia={seleccionarDia}
          diaSeleccionado={diaSeleccionado}
          actualizacion={actualizacion}
          detalle
        />

        <div className="space-y-4 lg:sticky lg:top-24">
          {confirmacion && (
            <section className="card overflow-hidden border-l-4 border-l-cat-laboratorio animar-entrada">
              <div className="p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-laboratorio-bg text-cat-laboratorio">
                    <CheckCircle2 size={20} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-tinta">
                      Cita de laboratorio confirmada
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-tinta/60">
                      {confirmacion.mensaje}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-papel px-4 py-3 ring-1 ring-inset ring-linea">
                  <p className="text-[11px] font-medium text-tinta/55">Fecha de tu cita</p>
                  <p className="mt-0.5 text-sm font-semibold text-tinta">
                    {fechaCalendario(confirmacion.fecha)}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-tinta/60">
                    {diaSemanaYMD(confirmacion.fecha)} · Laboratorio clínico · Sede principal
                  </p>
                  {confirmacion.cuposRestantes !== undefined && (
                    <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-medium text-tinta/60 ring-1 ring-inset ring-linea">
                      Cupos restantes ese día: {confirmacion.cuposRestantes}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Link to="/paciente/citas" className="btn-primary btn-sm flex-1 justify-center">
                    Ver mis citas
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmacion(null)}
                    className="btn-secondary btn-sm flex-1 justify-center"
                  >
                    Agendar otra
                  </button>
                </div>
              </div>
            </section>
          )}

          {errorCupo && (
            <section className="card overflow-hidden border-l-4 border-l-cat-laboratorio p-5 animar-entrada">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-laboratorio-bg text-cat-laboratorio">
                  <CalendarDays size={20} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-tinta">
                    {errorCupo.motivo === 'bloqueado'
                      ? 'Ese día está bloqueado'
                      : errorCupo.motivo === 'no_laborable'
                        ? 'Ese día el laboratorio no atiende'
                        : 'Ese día ya no tiene cupo'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-tinta/60">
                    {errorCupo.mensaje}
                  </p>
                </div>
              </div>
              {errorCupo.proximo && (
                <div className="mt-4 rounded-xl bg-papel px-4 py-3 ring-1 ring-inset ring-linea">
                  <p className="text-[11px] font-medium text-tinta/55">Próximo día con cupo</p>
                  <p className="mt-0.5 text-sm font-semibold text-tinta">
                    {fechaCalendario(errorCupo.proximo)}
                  </p>
                </div>
              )}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                {errorCupo.proximo && (
                  <button
                    type="button"
                    onClick={elegirProximo}
                    className="btn-primary btn-sm flex-1 justify-center"
                  >
                    <CalendarCheck2 size={14} />
                    Elegir ese día
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setErrorCupo(null)}
                  className="btn-secondary btn-sm flex-1 justify-center"
                >
                  <RefreshCw size={14} />
                  Elegir otro día
                </button>
              </div>
            </section>
          )}

          <section className="card p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-cat-laboratorio-bg text-cat-laboratorio ring-1 ring-inset ring-cat-laboratorio/15">
                <FlaskConical size={17} />
              </span>
              <div>
                <p className="text-[11px] font-medium text-cat-laboratorio">
                  Reserva de laboratorio
                </p>
                <h2 className="text-base font-bold text-tinta">Confirma tu cita</h2>
              </div>
            </div>

            {diaSeleccionado ? (
              <div className="mt-4 rounded-2xl bg-papel p-4 ring-1 ring-inset ring-linea">
                <div className="flex items-center gap-3">
                  <div className="w-14 shrink-0 rounded-xl bg-white py-2 text-center shadow-sm ring-1 ring-linea">
                    <p className="text-[10px] font-medium text-tinta/50">
                      {diaSemanaYMD(diaSeleccionado)}
                    </p>
                    <p className="mt-0.5 text-xl font-semibold leading-none text-tinta">
                      {diaNumeroYMD(diaSeleccionado)}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-tinta/50">
                      {mesCortoYMD(diaSeleccionado)}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-tinta">
                      {fechaCalendario(diaSeleccionado)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-tinta/60">
                      <MapPin size={12} className="shrink-0 text-tinta/40" />
                      Sede principal · Laboratorio clínico
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-linea bg-papel px-4 py-5 text-center">
                <CalendarDays size={22} className="mx-auto text-tinta/50" />
                <p className="mt-2 text-xs font-semibold text-tinta/60">
                  Selecciona un día con cupo en el calendario.
                </p>
              </div>
            )}

            {errorGeneral && (
              <p className="mt-3 flex items-start gap-1.5 text-xs font-medium text-alerta-clinica">
                <span aria-hidden="true">⚠</span>
                {errorGeneral}
              </p>
            )}

            <button
              type="button"
              onClick={confirmar}
              disabled={!diaSeleccionado || enviando}
              className="btn-primary mt-4 w-full py-3"
            >
              {enviando ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <CalendarCheck2 size={17} />
              )}
              {enviando ? 'Confirmando cita…' : 'Confirmar cita de laboratorio'}
            </button>

            <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-tinta/55">
              <Info size={13} className="mt-0.5 shrink-0 text-tinta/40" />
              La confirmación es inmediata si el día seleccionado aún tiene cupo. Si el cupo se
              agotó, te sugeriremos el próximo día disponible.
            </p>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-cat-laboratorio-bg text-cat-laboratorio ring-1 ring-inset ring-cat-laboratorio/15">
                  <Clock3 size={17} />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-cat-laboratorio">
                    Tus próximas citas
                  </p>
                  <h2 className="text-base font-bold text-tinta">Citas de laboratorio</h2>
                </div>
              </div>
              {proximas.length > 0 && (
                <span className="dato-clinico rounded-full bg-papel px-2.5 py-0.5 text-[11px] font-medium text-tinta/60 ring-1 ring-linea">
                  {proximas.length}
                </span>
              )}
            </div>

            {proximas.length === 0 ? (
              <div className="mt-2">
                <EmptyState
                  icono={CalendarDays}
                  titulo="Sin citas de laboratorio próximas"
                  descripcion="Cuando confirmes un día, tu cita aparecerá aquí."
                  compacto
                />
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {proximas.slice(0, 4).map((cita) => {
                  const ymd = fechaInput(cita.fecha);
                  const config = configEstadoCita(cita.estado);
                  return (
                    <li
                      key={cita.id}
                      className="flex items-center gap-3 rounded-xl bg-papel px-3 py-2.5 ring-1 ring-inset ring-linea"
                    >
                      <div className="w-10 shrink-0 rounded-lg bg-white py-1.5 text-center ring-1 ring-linea">
                        <p className="text-[10px] font-medium text-tinta/50">
                          {mesCortoYMD(ymd)}
                        </p>
                        <p className="mt-0.5 text-base font-semibold leading-none text-tinta">
                          {diaNumeroYMD(ymd)}
                        </p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-tinta">
                          {fechaCalendario(ymd)}
                        </p>
                        <p className="mt-0.5 text-[10px] text-tinta/50">
                          Laboratorio clínico · Sede principal
                        </p>
                      </div>
                      <Badge {...config} className="shrink-0" />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
