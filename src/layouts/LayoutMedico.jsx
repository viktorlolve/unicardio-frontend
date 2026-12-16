import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  ChevronRight,
  FlaskConical,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Users,
  X,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { fechaLarga } from '../utils/formato.js';

const NAV = [
  { to: '/medico', etiqueta: 'Resumen', icono: LayoutDashboard, roles: ['medico', 'staff'], exacto: true },
  { to: '/medico/pacientes', etiqueta: 'Pacientes', icono: Users, roles: ['medico', 'staff'] },
  { to: '/medico/agenda', etiqueta: 'Agenda', icono: CalendarDays, roles: ['medico', 'staff'] },
  { to: '/medico/laboratorio', etiqueta: 'Laboratorio', icono: FlaskConical, roles: ['medico', 'staff'] },
  { to: '/medico/tipos-estudio', etiqueta: 'Tipos de estudio', icono: Layers, roles: ['medico', 'staff'] },
  { to: '/medico/chat', etiqueta: 'Mensajes', icono: MessageCircle, roles: ['medico'] },
];

const TITULOS = [
  { prefijo: '/medico/pacientes/', titulo: 'Expediente del paciente', sub: 'Historial clínico' },
  { prefijo: '/medico/pacientes', titulo: 'Pacientes', sub: 'Cartera de la unidad' },
  { prefijo: '/medico/agenda', titulo: 'Agenda', sub: 'Citas y confirmaciones' },
  { prefijo: '/medico/laboratorio', titulo: 'Laboratorio clínico', sub: 'Exámenes y resultados' },
  { prefijo: '/medico/tipos-estudio', titulo: 'Tipos de estudio', sub: 'Catálogo del motor clínico' },
  { prefijo: '/medico/chat', titulo: 'Mensajes', sub: 'Comunicación con pacientes' },
  { prefijo: '/medico', titulo: 'Resumen', sub: 'Vista general de la unidad' },
];

function tituloDeRuta(pathname) {
  return TITULOS.find((item) => pathname.startsWith(item.prefijo)) ?? TITULOS[TITULOS.length - 1];
}

function ContenidoSidebar({ items, noLeidos, usuario, onCerrarSesion, onNavegar }) {
  return (
    <>
      <div className="relative px-5 pb-7 pt-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(circle_at_top_left,_rgba(67,167,151,0.28),_transparent_68%)]" />
        <div className="relative">
          <Logo variante="oscuro" />
        </div>
      </div>

      <div className="relative px-3">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-200/40">
          Portal médico
        </p>
        <nav className="space-y-1" aria-label="Navegación principal">
          {items.map((item) => {
            const Icono = item.icono;
            const insignia = item.to === '/medico/chat' ? noLeidos : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exacto}
                onClick={onNavegar}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-white/10 text-white ring-1 ring-inset ring-white/10'
                      : 'text-brand-100/60 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icono
                      size={18}
                      strokeWidth={isActive ? 2.2 : 1.8}
                      className={isActive ? 'text-brand-300' : 'text-brand-200/50 group-hover:text-brand-200'}
                    />
                    <span className="flex-1">{item.etiqueta}</span>
                    {insignia > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-coral-500 px-1.5 text-[10px] font-extrabold text-white">
                        {insignia}
                      </span>
                    )}
                    {isActive && <ChevronRight size={14} className="text-brand-300/70" />}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <div className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-inset ring-white/10">
          <div className="flex items-center gap-2 text-brand-100/80">
            <MapPin size={14} />
            <span className="text-xs font-bold">Sede Principal</span>
          </div>
          <p className="mt-1 pl-5 text-[11px] text-brand-100/45">Caracas, Venezuela</p>

          <div className="mt-3 flex items-center gap-2.5 border-t border-white/10 pt-3">
            <Avatar nombre={usuario?.nombre} tamano="sm" className="ring-brand-900" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{usuario?.nombre}</p>
              <p className="truncate text-[10px] text-brand-100/50">{usuario?.cargo}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCerrarSesion}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs font-bold text-brand-100/70 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={14} />
            Cerrar sesión
          </button>
        </div>
      </div>
    </>
  );
}

export default function LayoutMedico() {
  const { usuario, esMedico, esStaff, logout } = useAuth();
  const location = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const { datos: conversaciones } = useFetch('/conversaciones/mias', {
    activo: esMedico,
    intervalo: 30000,
  });
  const noLeidos = (conversaciones ?? []).reduce(
    (total, conversacion) => total + (conversacion.no_leidos || 0),
    0
  );

  const items = NAV.filter((item) =>
    item.roles.includes(esMedico ? 'medico' : esStaff ? 'staff' : 'paciente')
  );
  const { titulo, sub } = tituloDeRuta(location.pathname);

  useEffect(() => {
    setMenuAbierto(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuAbierto ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuAbierto]);

  const cerrarSesion = () => {
    logout();
    setMenuAbierto(false);
  };

  return (
    <div className="min-h-dvh bg-cream-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col overflow-hidden bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 lg:flex">
        <ContenidoSidebar
          items={items}
          noLeidos={noLeidos}
          usuario={usuario}
          onCerrarSesion={cerrarSesion}
        />
      </aside>

      {menuAbierto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 cursor-default bg-ink-900/50 backdrop-blur-sm"
            onClick={() => setMenuAbierto(false)}
            aria-label="Cerrar menú"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[290px] max-w-[85vw] flex-col overflow-hidden bg-gradient-to-b from-brand-950 via-brand-950 to-brand-900 shadow-2xl animar-entrada">
            <button
              type="button"
              onClick={() => setMenuAbierto(false)}
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-xl bg-white/5 text-brand-100/70 hover:bg-white/10 hover:text-white"
              aria-label="Cerrar menú"
            >
              <X size={18} />
            </button>
            <ContenidoSidebar
              items={items}
              noLeidos={noLeidos}
              usuario={usuario}
              onCerrarSesion={cerrarSesion}
              onNavegar={() => setMenuAbierto(false)}
            />
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-cream-50/85 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              className="btn-icon -ml-1 lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-600">
                {sub}
              </p>
              <h1 className="truncate text-[15px] font-extrabold text-ink-900 sm:text-base">
                {titulo}
              </h1>
            </div>

            <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-ink-500 xl:flex">
              <CalendarDays size={14} className="text-brand-500" />
              {fechaLarga(new Date())}
            </div>

            {esMedico ? (
              <Link
                to="/medico/chat"
                className="btn-icon relative"
                aria-label="Mensajes sin leer"
              >
                <Bell size={19} />
                {noLeidos > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral-500 ring-2 ring-cream-50" />
                )}
              </Link>
            ) : (
              <Link
                to="/medico/laboratorio"
                className="btn-icon relative"
                aria-label="Laboratorio"
              >
                <Bell size={19} />
              </Link>
            )}

            <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex">
              <Avatar nombre={usuario?.nombre} tamano="sm" />
              <div className="max-w-[150px]">
                <p className="truncate text-xs font-extrabold text-ink-900">{usuario?.nombre}</p>
                <p className="truncate text-[10px] font-medium text-ink-400">{usuario?.cargo}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={cerrarSesion}
              className="btn-icon"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
