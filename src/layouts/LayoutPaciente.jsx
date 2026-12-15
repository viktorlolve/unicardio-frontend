import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  CalendarDays,
  FileText,
  FlaskConical,
  Home,
  LogOut,
  MessageCircle,
  Pill,
  ShieldCheck,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useFetch } from '../hooks/useFetch.js';

const NAV = [
  { to: '/paciente', etiqueta: 'Inicio', icono: Home, exacto: true },
  { to: '/paciente/citas', etiqueta: 'Mis citas', icono: CalendarDays },
  { to: '/paciente/resultados', etiqueta: 'Resultados', icono: FlaskConical },
  { to: '/paciente/documentos', etiqueta: 'Documentos', icono: FileText },
  { to: '/paciente/tratamiento', etiqueta: 'Tratamiento', icono: Pill },
  { to: '/paciente/chat', etiqueta: 'Mensajes', icono: MessageCircle },
];

const NAV_MOVIL = NAV.filter((item) =>
  ['/paciente', '/paciente/citas', '/paciente/resultados', '/paciente/documentos', '/paciente/chat'].includes(item.to)
);

export default function LayoutPaciente() {
  const { usuario, logout } = useAuth();
  const { datos: conversaciones } = useFetch('/conversaciones/mias', { intervalo: 30000 });
  const noLeidos = (conversaciones ?? []).reduce(
    (total, conversacion) => total + (conversacion.no_leidos || 0),
    0
  );

  return (
    <div className="min-h-dvh bg-cream-50">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link to="/paciente" aria-label="Inicio">
            <Logo compacto className="sm:hidden" />
            <Logo className="hidden sm:flex" />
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
                    `relative inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                      isActive
                        ? 'bg-brand-50 text-brand-800'
                        : 'text-ink-500 hover:bg-slate-50 hover:text-ink-900'
                    }`
                  }
                >
                  <Icono size={15} />
                  {item.etiqueta}
                  {item.to === '/paciente/chat' && noLeidos > 0 && (
                    <span className="grid h-4 min-w-4 place-items-center rounded-full bg-coral-500 px-1 text-[9px] font-extrabold text-white">
                      {noLeidos}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-100 md:inline-flex">
              <ShieldCheck size={12} />
              Datos protegidos
            </span>
            <div className="hidden text-right sm:block">
              <p className="max-w-[140px] truncate text-xs font-extrabold text-ink-900">
                {usuario?.nombre}
              </p>
              <p className="text-[10px] font-medium text-ink-400">Portal del paciente</p>
            </div>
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
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Navegación inferior"
      >
        <div className="mx-auto flex max-w-md items-stretch justify-around px-1">
          {NAV_MOVIL.map((item) => {
            const Icono = item.icono;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exacto}
                className={({ isActive }) =>
                  `relative flex flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-bold transition ${
                    isActive ? 'text-brand-800' : 'text-ink-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`grid h-8 w-12 place-items-center rounded-xl transition ${
                        isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-400'
                      }`}
                    >
                      <Icono size={19} strokeWidth={isActive ? 2.2 : 1.8} />
                    </span>
                    {item.etiqueta}
                    {item.to === '/paciente/chat' && noLeidos > 0 && (
                      <span className="absolute right-4 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-coral-500 px-1 text-[9px] font-extrabold text-white">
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
    </div>
  );
}
