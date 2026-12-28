import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  FlaskConical,
  Info,
  Loader2,
  Save,
} from 'lucide-react';
import PestanasAgenda from '../../components/PestanasAgenda.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { fechaCalendario } from '../../utils/formato.js';
import AgendaConfiguracionMedica from './AgendaConfiguracionMedica.jsx';

function ConfiguracionLaboratorio() {
  const { notificar } = useToast();
  const { datos, cargando, error, recargar, setDatos } = useFetch(
    '/citas-laboratorio/configuracion'
  );
  const [cupo, setCupo] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (datos) setCupo(String(datos.cupo_maximo_diario ?? ''));
  }, [datos]);

  const cupoVigente = datos?.cupo_maximo_diario ?? null;
  const cupoPermitido = datos?.cupo_maximo_permitido ?? 500;
  const cupoNumerico = Number(cupo);
  const cupoValido =
    cupo !== '' &&
    Number.isInteger(cupoNumerico) &&
    cupoNumerico >= 0 &&
    cupoNumerico <= cupoPermitido;
  const sinCambios = cupoVigente !== null && cupoNumerico === cupoVigente;

  const guardar = async (evento) => {
    evento.preventDefault();
    if (!cupoValido) {
      notificar(
        `El cupo debe ser un número entero entre 0 y ${cupoPermitido}.`,
        'error'
      );
      return;
    }
    if (sinCambios) return;
    setGuardando(true);
    try {
      const respuesta = await api('/citas-laboratorio/configuracion', {
        method: 'PUT',
        body: { cupo_maximo_diario: cupoNumerico },
      });
      setDatos(respuesta);
      notificar(
        `Cupo diario actualizado a ${respuesta.cupo_maximo_diario} paciente(s).`
      );
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-sm text-tinta/60">
        Defina cuántos pacientes de laboratorio clínico pueden agendarse por día. El
        cupo es único para todo el laboratorio y se aplica a todas las fechas.
      </p>

      {cargando && !datos && <Cargando filas={2} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <section className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                  <FlaskConical size={16} className="text-cat-laboratorio" />
                  Cupo máximo diario
                </h2>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-tinta/55">
                  Aplica a todos los días de atención del laboratorio clínico. El
                  calendario de disponibilidad de los pacientes se actualiza de
                  inmediato al guardar.
                </p>
              </div>
              <span className="chip shrink-0 bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/20">
                Vigente: <span className="dato-clinico">{cupoVigente}</span>
              </span>
            </div>

            <form onSubmit={guardar} className="mt-5 space-y-4">
              <div className="max-w-xs">
                <label className="label" htmlFor="cupo-laboratorio">
                  Pacientes por día
                </label>
                <input
                  id="cupo-laboratorio"
                  type="number"
                  min="0"
                  max={cupoPermitido}
                  step="1"
                  inputMode="numeric"
                  value={cupo}
                  onChange={(evento) => setCupo(evento.target.value)}
                  className="input dato-clinico text-lg"
                  disabled={guardando}
                  required
                />
                <p className="mt-1.5 text-[11px] leading-relaxed text-tinta/50">
                  Entre 0 y {cupoPermitido}. Use 0 para cerrar nuevas reservas de
                  laboratorio.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={guardando || !cupoValido || sinCambios}
                  className="btn-primary btn-sm"
                >
                  {guardando ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  {guardando ? 'Guardando…' : 'Guardar cupo diario'}
                </button>
                {!sinCambios && cupoVigente !== null && (
                  <button
                    type="button"
                    onClick={() => setCupo(String(cupoVigente))}
                    disabled={guardando}
                    className="btn-secondary btn-sm"
                  >
                    Descartar cambio
                  </button>
                )}
              </div>
            </form>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-papel px-4 py-3 text-xs leading-relaxed text-tinta/60 ring-1 ring-inset ring-linea">
              <Info size={15} className="mt-0.5 shrink-0 text-carmesi" />
              <p>
                El cupo se valida cuando el paciente solicita la cita. Si lo reduce por
                debajo de las citas que ya existen en un día, esas citas no se cancelan:
                solo se impiden nuevas reservas hasta que la ocupación baje del nuevo
                límite.
              </p>
            </div>
          </section>

          <div className="space-y-5">
            <section className="card p-4 sm:p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                <CalendarDays size={16} className="text-carmesi" />
                Resumen de hoy
              </h2>
              <p className="mt-0.5 text-[11px] text-tinta/50">
                {fechaCalendario(datos.fecha_hoy)}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-papel px-3.5 py-3 ring-1 ring-inset ring-linea">
                  <p className="text-[11px] font-medium text-tinta/55">Citas activas</p>
                  <p className="dato-clinico mt-1 text-2xl font-medium text-tinta">
                    {datos.citas_activas_hoy}
                  </p>
                </div>
                <div className="rounded-xl bg-papel px-3.5 py-3 ring-1 ring-inset ring-linea">
                  <p className="text-[11px] font-medium text-tinta/55">
                    Cupos restantes
                  </p>
                  <p className="dato-clinico mt-1 text-2xl font-medium text-carmesi">
                    {datos.cupos_restantes_hoy}
                  </p>
                </div>
              </div>

              {(() => {
                const base = Math.max(datos.cupo_maximo_diario, 1);
                const ocupacion = Math.min(
                  100,
                  Math.round((datos.citas_activas_hoy / base) * 100)
                );
                return (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] font-medium text-tinta/55">
                      <span>Ocupación de hoy</span>
                      <span className="dato-clinico">{ocupacion}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-linea/70">
                      <div
                        className="h-full rounded-full bg-cat-laboratorio transition-[width] duration-300"
                        style={{ width: `${ocupacion}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-tinta/50">
                      {datos.cupo_maximo_diario === 0
                        ? 'Las reservas de laboratorio están cerradas con el cupo actual.'
                        : `${datos.citas_activas_hoy} de ${datos.cupo_maximo_diario} cupos usados hoy.`}
                    </p>
                  </div>
                );
              })()}
            </section>

            <section className="card p-4 sm:p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-tinta">
                <CheckCircle2 size={16} className="text-cat-consulta" />
                Cómo funciona
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-tinta/60">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-laboratorio" />
                  La disponibilidad del mes se calcula con este cupo y las citas activas
                  de cada fecha.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-laboratorio" />
                  Las citas de laboratorio se confirman automáticamente cuando el día
                  tiene cupo.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-laboratorio" />
                  Si un día está lleno, el sistema propone la fecha más próxima con cupo
                  disponible.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cat-laboratorio" />
                  Cambiar el cupo no requiere regenerar cupos ni modificar citas
                  existentes.
                </li>
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AgendaConfiguracion() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pestana =
    searchParams.get('tab') === 'laboratorio' ? 'laboratorio' : 'medica';

  const cambiarPestana = (valor) => {
    const siguiente = new URLSearchParams(searchParams);
    if (valor === 'medica') {
      siguiente.delete('tab');
    } else {
      siguiente.set('tab', valor);
    }
    setSearchParams(siguiente, { replace: true });
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Configuración</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Agenda y disponibilidad
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-tinta/60">
          Configure la plantilla semanal y los bloqueos de la agenda médica, o el cupo
          diario de pacientes de la agenda de laboratorio.
        </p>
      </header>

      <PestanasAgenda
        valor={pestana}
        onChange={cambiarPestana}
        contexto="configuracion"
      />

      <div
        id={`panel-configuracion-${pestana}`}
        role="tabpanel"
        aria-labelledby={`pestana-configuracion-${pestana}`}
        className="animar-entrada"
      >
        {pestana === 'medica' ? (
          <AgendaConfiguracionMedica />
        ) : (
          <ConfiguracionLaboratorio />
        )}
      </div>
    </div>
  );
}
