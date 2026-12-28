import { useState } from 'react';
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Loader2,
  RefreshCw,
  UserRound,
  XCircle,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { configEstadoCita } from '../../data/estados.js';
import {
  fechaCalendario,
  fechaLarga,
  hoyISO,
  sumarDiasISO,
} from '../../utils/formato.js';

function accionesPara(estado) {
  if (estado === 'confirmada') {
    return [
      {
        estado: 'completada',
        etiqueta: 'Completada',
        icono: CheckCircle2,
        clase: 'btn-secondary btn-sm text-cat-imagen',
      },
      {
        estado: 'no_asistio',
        etiqueta: 'No asistió',
        icono: XCircle,
        clase: 'btn-secondary btn-sm text-cat-laboratorio',
      },
      {
        estado: 'cancelada',
        etiqueta: 'Cancelar',
        icono: Ban,
        clase: 'btn-danger btn-sm',
      },
    ];
  }
  return [
    {
      estado: 'confirmada',
      etiqueta: 'Reabrir',
      icono: RefreshCw,
      clase: 'btn-secondary btn-sm',
    },
  ];
}

export default function AgendaLaboratorio() {
  const { esStaff } = useAuth();
  const { notificar } = useToast();
  const [fecha, setFecha] = useState(hoyISO());
  const [accionando, setAccionando] = useState(null);

  const { datos, cargando, error, recargar } = useFetch(
    `/citas-laboratorio?fecha=${fecha}`,
    { intervalo: 30000 }
  );

  const citas = datos?.citas ?? [];
  const cupoMaximo = datos?.cupo_maximo ?? 0;
  const cuposRestantes = datos?.cupos_restantes ?? 0;
  const total = datos?.total ?? 0;
  const porAtender = citas.filter((cita) => cita.estado === 'confirmada').length;
  const atendidas = citas.filter((cita) => cita.estado === 'completada').length;

  const cambiarEstado = async (cita, estado) => {
    setAccionando(`${cita.id}:${estado}`);
    try {
      await api(`/citas-laboratorio/${cita.id}/estado`, {
        method: 'PATCH',
        body: { estado },
      });
      notificar(`Cita actualizada: ${configEstadoCita(estado).etiqueta}.`);
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setAccionando(null);
    }
  };

  const resumen = [
    {
      etiqueta: 'Pacientes del día',
      valor: total,
      clase: 'text-tinta',
      icono: UserRound,
      tono: 'bg-cat-laboratorio-bg text-cat-laboratorio',
    },
    {
      etiqueta: 'Por atender',
      valor: porAtender,
      clase: 'text-cat-imagen',
      icono: FlaskConical,
      tono: 'bg-cat-imagen-bg text-cat-imagen',
    },
    {
      etiqueta: 'Atendidos',
      valor: atendidas,
      clase: 'text-cat-consulta',
      icono: CheckCircle2,
      tono: 'bg-cat-consulta-bg text-cat-consulta',
    },
    {
      etiqueta: 'Cupo disponible',
      valor: `${cuposRestantes}/${cupoMaximo}`,
      clase: 'text-carmesi',
      icono: CalendarDays,
      tono: 'bg-cat-imagen-bg text-cat-imagen',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-tinta">
            Pacientes de laboratorio
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-tinta/60">
            {esStaff
              ? 'Pacientes esperados por día, con cupo diario y control de asistencia.'
              : 'Pacientes de laboratorio agendados para el día seleccionado.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-tinta/65 ring-1 ring-inset ring-linea sm:self-auto">
          <FlaskConical size={15} className="text-cat-laboratorio" />
          Cupo diario: <span className="dato-clinico font-medium text-tinta">{cupoMaximo}</span>
        </div>
      </div>

      <section className="card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFecha((actual) => sumarDiasISO(actual, -1))}
              className="btn-icon border border-linea"
              aria-label="Día anterior"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="min-w-0 flex-1 text-center lg:min-w-[240px]">
              <p className="text-[11px] font-medium text-carmesi">
                {fecha === hoyISO() ? 'Hoy' : 'Fecha seleccionada'}
              </p>
              <p className="truncate text-sm font-semibold text-tinta">
                {fechaCalendario(fecha)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFecha((actual) => sumarDiasISO(actual, 1))}
              className="btn-icon border border-linea"
              aria-label="Día siguiente"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {fecha !== hoyISO() && (
              <button
                type="button"
                onClick={() => setFecha(hoyISO())}
                className="btn-secondary btn-sm justify-center"
              >
                <CalendarDays size={14} />
                Ir a hoy
              </button>
            )}
            <input
              type="date"
              value={fecha}
              onChange={(evento) => setFecha(evento.target.value || hoyISO())}
              className="input py-2 sm:w-auto"
              aria-label="Seleccionar fecha de la agenda de laboratorio"
            />
          </div>
        </div>
      </section>

      {datos && datos.habilitado === false && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-linea bg-white px-4 py-3 text-xs leading-relaxed text-tinta/65">
          <Ban size={15} className="mt-0.5 shrink-0 text-carmesi" />
          <p>
            <span className="font-semibold text-tinta">
              {datos.motivo_cierre === 'bloqueado'
                ? 'Este día está bloqueado para laboratorio.'
                : 'El laboratorio no atiende este día.'}
            </span>{' '}
            No se aceptan nuevas reservas, pero las citas ya existentes se muestran para
            que puedan reagendarse o cancelarse.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {resumen.map((item) => {
          const Icono = item.icono;
          return (
            <div key={item.etiqueta} className="card flex items-center gap-3 px-4 py-3">
              <span
                className={`hidden h-10 w-10 shrink-0 place-items-center rounded-xl sm:grid ${item.tono}`}
              >
                <Icono size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-tinta/55">{item.etiqueta}</p>
                <p className={`dato-clinico mt-0.5 text-2xl font-medium ${item.clase}`}>
                  {item.valor}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {cargando && !datos && <Cargando filas={4} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-tinta">
                Pacientes de {fecha === hoyISO() ? 'hoy' : fechaLarga(fecha).toLowerCase()}
              </h2>
              <p className="mt-0.5 text-[11px] text-tinta/50">
                {total} paciente{total === 1 ? '' : 's'} con cita activa ·{' '}
                {cuposRestantes} cupo{cuposRestantes === 1 ? '' : 's'} restante
                {cuposRestantes === 1 ? '' : 's'}
              </p>
            </div>
            {cargando && <Loader2 size={16} className="animate-spin text-carmesi/70" />}
          </div>

          {citas.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={FlaskConical}
                titulo="Sin citas de laboratorio para este día"
                descripcion="Selecciona otra fecha para revisar los pacientes agendados."
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {citas.map((cita) => {
                const config = configEstadoCita(cita.estado);
                const nombre = cita.paciente?.nombre || 'Paciente';
                const cedula = cita.paciente?.cedula || 'Sin cédula';
                const acciones = esStaff ? accionesPara(cita.estado) : [];
                return (
                  <article
                    key={cita.id}
                    className={`card overflow-hidden border-l-4 border-l-cat-laboratorio ${
                      cita.estado === 'cancelada' ? 'opacity-70' : ''
                    }`}
                  >
                    <div className="flex flex-col gap-4 p-3.5 sm:flex-row sm:items-center sm:px-4">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar nombre={nombre} tamano="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="truncate text-sm font-semibold text-tinta">
                              {nombre}
                            </h3>
                            <Badge {...config} />
                          </div>
                          <p className="mt-0.5 text-xs text-tinta/60">
                            Cédula:{' '}
                            <span className="dato-clinico font-medium text-tinta/80">
                              {cedula}
                            </span>
                          </p>
                        </div>
                      </div>

                      {acciones.length > 0 && (
                        <div className="flex flex-wrap gap-2 sm:justify-end">
                          {acciones.map((accion) => {
                            const Icono = accion.icono;
                            const ocupado =
                              accionando === `${cita.id}:${accion.estado}`;
                            return (
                              <button
                                key={accion.estado}
                                type="button"
                                onClick={() => cambiarEstado(cita, accion.estado)}
                                disabled={Boolean(accionando)}
                                className={accion.clase}
                              >
                                {ocupado ? (
                                  <Loader2 size={13} className="animate-spin" />
                                ) : (
                                  <Icono size={13} />
                                )}
                                {accion.etiqueta}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
