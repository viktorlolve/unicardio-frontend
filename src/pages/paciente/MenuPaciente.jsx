import { Link } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  FileText,
  FlaskConical,
  Home,
  LogOut,
  MessageCircle,
  Pill,
  TestTube,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';

const SECCIONES = [
  {
    titulo: 'Mi salud',
    paginas: [
      {
        to: '/paciente',
        etiqueta: 'Inicio',
        detalle: 'Resumen de tu actividad y próximas citas',
        icono: Home,
      },
      {
        to: '/paciente/citas',
        etiqueta: 'Mis citas',
        detalle: 'Consultas médicas y citas de laboratorio',
        icono: CalendarDays,
      },
      {
        to: '/paciente/estudios',
        etiqueta: 'Estudios',
        detalle: 'Resultados, informes y evolución clínica',
        icono: FlaskConical,
      },
      {
        to: '/paciente/composicion-corporal',
        etiqueta: 'Composición corporal',
        detalle: 'Peso, IMC, grasa, músculo y metabolismo',
        icono: Activity,
      },
      {
        to: '/paciente/tratamiento',
        etiqueta: 'Mi tratamiento',
        detalle: 'Medicamentos e indicaciones vigentes',
        icono: Pill,
      },
      {
        to: '/paciente/documentos',
        etiqueta: 'Documentos',
        detalle: 'Recetas, órdenes y referencias',
        icono: FileText,
      },
    ],
  },
  {
    titulo: 'Agendar',
    paginas: [
      {
        to: '/paciente/solicitar-cita',
        etiqueta: 'Solicitar cita',
        detalle: 'Elige día y hora con tu médico',
        icono: CalendarPlus,
      },
      {
        to: '/paciente/solicitar-laboratorio',
        etiqueta: 'Cita de laboratorio',
        detalle: 'Reserva un cupo para tus exámenes',
        icono: TestTube,
      },
    ],
  },
  {
    titulo: 'Comunicación',
    paginas: [
      {
        to: '/paciente/chat',
        etiqueta: 'Mensajes',
        detalle: 'Conversa con tu equipo médico',
        icono: MessageCircle,
      },
    ],
  },
];

export default function MenuPaciente() {
  const { usuario, logout } = useAuth();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <p className="eyebrow">Menú</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Todas las páginas
        </h1>
        <p className="mt-1 text-sm text-tinta/60">
          Accede a cada sección de tu portal del paciente.
        </p>
      </header>

      {SECCIONES.map((seccion) => (
        <section key={seccion.titulo} className="space-y-2.5">
          <h2 className="px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-tinta/45">
            {seccion.titulo}
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {seccion.paginas.map((pagina) => {
              const Icono = pagina.icono;
              return (
                <Link
                  key={pagina.to}
                  to={pagina.to}
                  className="card card-hover group flex items-center gap-3 p-3.5"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-carmesi/5 text-carmesi ring-1 ring-inset ring-carmesi/10">
                    <Icono size={19} strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-tinta">
                      {pagina.etiqueta}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-tinta/55">
                      {pagina.detalle}
                    </span>
                  </span>
                  <ChevronRight
                    size={17}
                    className="shrink-0 text-tinta/30 transition group-hover:translate-x-0.5 group-hover:text-carmesi"
                  />
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      <section className="card flex items-center gap-3 p-4">
        <Avatar nombre={usuario?.nombre} tamano="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-tinta">{usuario?.nombre}</p>
          <p className="truncate text-xs text-tinta/55">Portal del paciente</p>
        </div>
        <button type="button" onClick={logout} className="btn-ghost btn-sm text-carmesi">
          <LogOut size={15} />
          Salir
        </button>
      </section>
    </div>
  );
}
