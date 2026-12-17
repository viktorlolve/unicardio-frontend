import { Copy, Plus, Trash2 } from 'lucide-react';

const DIAS = [
  { valor: 1, etiqueta: 'Lunes' },
  { valor: 2, etiqueta: 'Martes' },
  { valor: 3, etiqueta: 'Miércoles' },
  { valor: 4, etiqueta: 'Jueves' },
  { valor: 5, etiqueta: 'Viernes' },
  { valor: 6, etiqueta: 'Sábado' },
  { valor: 0, etiqueta: 'Domingo' },
];

const TRAMO_INICIAL = {
  hora_inicio: '08:00',
  hora_fin: '12:00',
  duracion_slot_minutos: 30,
};

function sumarHoras(hora, horas) {
  const [hh, mm] = String(hora || '08:00').split(':').map(Number);
  const total = Math.min(hh * 60 + mm + horas * 60, 23 * 60 + 59);
  const h = String(Math.floor(total / 60)).padStart(2, '0');
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m}`;
}

function ordenar(bloques) {
  return bloques
    .slice()
    .sort(
      (a, b) =>
        Number(a.dia_semana) - Number(b.dia_semana) ||
        String(a.hora_inicio).localeCompare(String(b.hora_inicio))
    );
}

/**
 * Selector de horario semanal reutilizable:
 * switch abierto/cerrado por día, múltiples tramos por día, duración de cupo
 * y acción "Copiar a todos los días".
 *
 * `valor` es una lista plana de bloques:
 *   { dia_semana: 0..6 (0 = domingo), hora_inicio: 'HH:MM',
 *     hora_fin: 'HH:MM', duracion_slot_minutos: number }
 */
export default function SelectorHorarioSemanal({ valor = [], onChange }) {
  const tramosDe = (dia) =>
    ordenar(valor.filter((bloque) => Number(bloque.dia_semana) === dia));

  const actualizarDia = (dia, tramos) => {
    const otros = valor.filter((bloque) => Number(bloque.dia_semana) !== dia);
    const nuevos = tramos.map((tramo) => ({
      ...tramo,
      dia_semana: dia,
      duracion_slot_minutos: Math.max(
        5,
        Number(tramo.duracion_slot_minutos) || 30
      ),
    }));
    onChange(ordenar([...otros, ...nuevos]));
  };

  const alternarDia = (dia, activo) => {
    if (activo) {
      actualizarDia(dia, []);
    } else {
      actualizarDia(dia, [{ ...TRAMO_INICIAL }]);
    }
  };

  const cambiarTramo = (dia, indice, campo, nuevoValor) => {
    const tramos = tramosDe(dia);
    const siguiente = tramos.map((tramo, i) =>
      i === indice ? { ...tramo, [campo]: nuevoValor } : tramo
    );
    actualizarDia(dia, siguiente);
  };

  const agregarTramo = (dia) => {
    const tramos = tramosDe(dia);
    const ultimo = tramos[tramos.length - 1];
    const inicio = ultimo?.hora_fin || '08:00';
    const fin = sumarHoras(inicio, 2);
    actualizarDia(dia, [
      ...tramos,
      {
        hora_inicio: inicio,
        hora_fin: fin <= inicio ? '23:59' : fin,
        duracion_slot_minutos: ultimo?.duracion_slot_minutos || 30,
      },
    ]);
  };

  const quitarTramo = (dia, indice) => {
    const tramos = tramosDe(dia).filter((_, i) => i !== indice);
    actualizarDia(dia, tramos);
  };

  const copiarATodos = (dia) => {
    const tramos = tramosDe(dia);
    if (!tramos.length) return;
    const todos = DIAS.flatMap((item) =>
      tramos.map((tramo) => ({
        ...tramo,
        dia_semana: item.valor,
        duracion_slot_minutos: Number(tramo.duracion_slot_minutos) || 30,
      }))
    );
    onChange(ordenar(todos));
  };

  return (
    <div className="space-y-2.5">
      {DIAS.map((dia) => {
        const tramos = tramosDe(dia.valor);
        const activo = tramos.length > 0;
        return (
          <div
            key={dia.valor}
            className={`rounded-xl border p-3 transition ${
              activo ? 'border-linea bg-white' : 'border-linea/70 bg-papel/60'
            }`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={activo}
                aria-label={`${activo ? 'Cerrar' : 'Abrir'} ${dia.etiqueta}`}
                onClick={() => alternarDia(dia.valor, activo)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
                  activo ? 'bg-carmesi' : 'bg-linea'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition ${
                    activo ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span
                className={`min-w-20 text-sm font-semibold ${
                  activo ? 'text-tinta' : 'text-tinta/45'
                }`}
              >
                {dia.etiqueta}
              </span>
              {!activo && (
                <span className="text-[11px] text-tinta/40">Cerrado</span>
              )}

              {activo && (
                <div className="ml-auto flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copiarATodos(dia.valor)}
                    className="btn-ghost btn-sm"
                    title={`Copiar el horario de ${dia.etiqueta} a todos los días`}
                  >
                    <Copy size={13} />
                    Copiar a todos los días
                  </button>
                  <button
                    type="button"
                    onClick={() => agregarTramo(dia.valor)}
                    className="btn-secondary btn-sm"
                  >
                    <Plus size={13} />
                    Agregar tramo
                  </button>
                </div>
              )}
            </div>

            {activo && (
              <div className="mt-3 space-y-2 border-t border-linea/70 pt-3">
                {tramos.map((tramo, indice) => (
                  <div
                    key={`${dia.valor}-${indice}`}
                    className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[1fr_1fr_130px_auto]"
                  >
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-semibold text-tinta/55">
                        Desde
                      </span>
                      <input
                        type="time"
                        value={tramo.hora_inicio}
                        onChange={(evento) =>
                          cambiarTramo(
                            dia.valor,
                            indice,
                            'hora_inicio',
                            evento.target.value
                          )
                        }
                        className="input py-2"
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-semibold text-tinta/55">
                        Hasta
                      </span>
                      <input
                        type="time"
                        value={tramo.hora_fin}
                        onChange={(evento) =>
                          cambiarTramo(
                            dia.valor,
                            indice,
                            'hora_fin',
                            evento.target.value
                          )
                        }
                        className="input py-2"
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-semibold text-tinta/55">
                        Duración (min)
                      </span>
                      <input
                        type="number"
                        min="5"
                        max="480"
                        step="5"
                        value={tramo.duracion_slot_minutos}
                        onChange={(evento) =>
                          cambiarTramo(
                            dia.valor,
                            indice,
                            'duracion_slot_minutos',
                            evento.target.value
                          )
                        }
                        className="input dato-clinico py-2"
                        required
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => quitarTramo(dia.valor, indice)}
                      className="btn-icon h-10 w-10 border border-linea text-tinta/55 hover:border-carmesi/30 hover:text-carmesi"
                      title="Quitar tramo"
                      aria-label={`Quitar tramo ${indice + 1} de ${dia.etiqueta}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
