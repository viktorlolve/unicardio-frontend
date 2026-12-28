import { CalendarDays, CheckCircle2, FlaskConical } from 'lucide-react';

const PESTANAS = [
  {
    clave: 'medica',
    etiqueta: 'Agenda médica',
    icono: CalendarDays,
    activo:
      'border-carmesi shadow-[0_10px_28px_-20px_rgba(127,14,29,0.55)] ring-2 ring-carmesi/10',
    iconoActivo: 'bg-carmesi text-white',
    tono: 'bg-cat-consulta-bg text-cat-consulta',
    indicador: 'border-carmesi text-carmesi',
  },
  {
    clave: 'laboratorio',
    etiqueta: 'Agenda de laboratorio',
    icono: FlaskConical,
    activo:
      'border-cat-laboratorio shadow-[0_10px_28px_-20px_rgba(110,75,138,0.55)] ring-2 ring-cat-laboratorio/10',
    iconoActivo: 'bg-cat-laboratorio text-white',
    tono: 'bg-cat-laboratorio-bg text-cat-laboratorio',
    indicador: 'border-cat-laboratorio text-cat-laboratorio',
  },
];

const DESCRIPCIONES = {
  agenda: {
    medica: 'Consultas, confirmaciones y control de asistencia.',
    laboratorio: 'Pacientes por día, cupo diario y control de asistencia.',
  },
  configuracion: {
    medica: 'Plantilla semanal, bloqueos y regeneración de cupos.',
    laboratorio: 'Cupo máximo diario de pacientes de laboratorio.',
  },
};

/**
 * Selector principal de agenda con dos pestañas visibles y diferenciadas:
 * médica y laboratorio. Se usa tanto en la vista de agendas como en su
 * configuración para mantener la misma navegación.
 */
export default function PestanasAgenda({
  valor = 'medica',
  onChange,
  contexto = 'agenda',
}) {
  const descripciones = DESCRIPCIONES[contexto] ?? DESCRIPCIONES.agenda;

  return (
    <div
      className="grid gap-2.5 sm:grid-cols-2"
      role="tablist"
      aria-label="Seleccionar agenda"
    >
      {PESTANAS.map((item) => {
        const activa = valor === item.clave;
        const Icono = item.icono;
        return (
          <button
            key={item.clave}
            type="button"
            role="tab"
            id={`pestana-${contexto}-${item.clave}`}
            aria-selected={activa}
            aria-controls={`panel-${contexto}-${item.clave}`}
            onClick={() => onChange(item.clave)}
            className={`group flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-carmesi/15 ${
              activa
                ? `bg-white ${item.activo}`
                : 'border-linea bg-white/50 hover:border-carmesi/25 hover:bg-white'
            }`}
          >
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition ${
                activa ? item.iconoActivo : item.tono
              }`}
            >
              <Icono size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block text-sm font-semibold sm:text-[15px] ${
                  activa ? 'text-tinta' : 'text-tinta/70'
                }`}
              >
                {item.etiqueta}
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-tinta/55">
                {descripciones[item.clave]}
              </span>
            </span>
            <span
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition ${
                activa ? item.indicador : 'border-linea text-transparent'
              }`}
              aria-hidden="true"
            >
              <CheckCircle2 size={14} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
