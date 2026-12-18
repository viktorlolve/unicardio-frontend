import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  FileText,
  FlaskConical,
  Home,
  LogOut,
  MessageCircle,
  Pill,
  ShieldCheck,
  TestTube,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Avatar from '../components/Avatar.jsx';
import BannerCookies from '../components/BannerCookies.jsx';
import CampanaNotificaciones from '../components/CampanaNotificaciones.jsx';
import VentanaNotificacionesPush from '../components/VentanaNotificacionesPush.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useFetch } from '../hooks/useFetch.js';

const NAV = [
  { to: '/paciente', etiqueta: 'Inicio', icono: Home, exacto: true },
  { to: '/paciente/citas', etiqueta: 'Mis citas', icono: CalendarDays },
  { to: '/paciente/solicitar-laboratorio', etiqueta: 'Cita laboratorio', etiquetaCorta: 'Cita lab.', icono: TestTube },
  { to: '/paciente/estudios', etiqueta: 'Estudios', icono: FlaskConical },
  { to: '/paciente/composicion-corporal', etiqueta: 'Composición', etiquetaCorta: 'Composición', icono: Activity },
  { to: '/paciente/documentos', etiqueta: 'Documentos', icono: FileText },
  { to: '/paciente/tratamiento', etiqueta: 'Tratamiento', icono: Pill },
  { to: '/paciente/chat', etiqueta: 'Mensajes', icono: MessageCircle },
];

const NAV_MOVIL = NAV.filter((item) =>
  [
    '/paciente',
    '/paciente/citas',
    '/paciente/solicitar-laboratorio',
    '/paciente/estudios',
    '/paciente/composicion-corporal',
    '/paciente/documentos',
    '/paciente/chat',
  ].includes(item.to)
);

export default function LayoutPaciente() {
  const { usuario, logout } = useAuth();
  const { datos: conversaciones } = useFetch('/conversaciones/mias', { intervalo: 30000 });
  const noLeidos = (conversaciones ?? []).reduce(
    (total, conversacion) => total + (conversacion.no_leidos || 0),
    0
  );

  return (
    <div className="min-h-dvh bg-papel">
      <header className="sticky top-0 z-30 border-b border-linea bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link to="/paciente" aria-label="Inicio">
            <Logo compacto className="sm:hidden" />
            <Logo className="hidden sm:block" />
          </Link>

          <nav className="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Navegación del paciente">
            {NAV.map((item) => {
              const Icono = item.icono;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exacto}
                  className={({ isActive }) =>
                    `relative inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-carmesi/5 text-carmesi'
                        : 'text-tinta/60 hover:bg-tinta/[0.03] hover:text-tinta'
                    }`
                  }
                >
                  <Icono size={15} />
                  {item.etiqueta}
                  {item.to === '/paciente/chat' && noLeidos > 0 && (
                    <span className="dato-clinico grid h-4 min-w-4 place-items-center rounded-full bg-cat-imagen px-1 text-[9px] font-medium text-white">
                      {noLeidos}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-papel px-2.5 py-1 text-[10px] font-semibold text-tinta/60 ring-1 ring-inset ring-linea md:inline-flex">
              <ShieldCheck size={12} />
              Datos protegidos
            </span>
            <div className="hidden text-right sm:block">
              <p className="max-w-[140px] truncate text-xs font-bold text-tinta">
                {usuario?.nombre}
              </p>
              <p className="text-[10px] font-medium text-tinta/50">Portal del paciente</p>
            </div>
            <CampanaNotificaciones />
            <Avatar nombre={usuario?.nombre} tamano="sm" />
            <button
              type="button"
              onClick={logout}
              className="btn-icon"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:pb-12">
        <Outlet />
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-linea bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Navegación inferior"
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-around px-1">
          {NAV_MOVIL.map((item) => {
            const Icono = item.icono;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exacto}
                className={({ isActive }) =>
                  `relative flex flex-1 flex-col items-center gap-0.5 px-0.5 py-2 text-[9.5px] font-semibold transition ${
                    isActive ? 'text-carmesi' : 'text-tinta/50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`grid h-8 w-10 place-items-center rounded-xl transition ${
                        isActive ? 'bg-carmesi/5 text-carmesi' : 'text-tinta/50'
                      }`}
                    >
                      <Icono size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                    </span>
                    <span className="truncate">{item.etiquetaCorta || item.etiqueta}</span>
                    {item.to === '/paciente/chat' && noLeidos > 0 && (
                      <span className="dato-clinico absolute right-2 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-cat-imagen px-1 text-[9px] font-medium text-white">
                        {noLeidos}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(62px+env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-2 px-3 sm:px-4 lg:bottom-0 lg:pb-4">
        <BannerCookies fija={false} />
        <VentanaNotificacionesPush fija={false} />
      </div>
    </div>
  );
}
