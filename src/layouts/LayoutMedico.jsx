import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  CalendarCheck2,
  CalendarDays,
  ChevronRight,
  FlaskConical,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Avatar from '../components/Avatar.jsx';
import BannerCookies from '../components/BannerCookies.jsx';
import CampanaNotificaciones from '../components/CampanaNotificaciones.jsx';
import VentanaNotificacionesPush from '../components/VentanaNotificacionesPush.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { fechaLarga } from '../utils/formato.js';

const NAV = [
  { to: '/medico/hoy', etiqueta: 'Hoy', icono: CalendarCheck2, roles: ['medico', 'staff'] },
  { to: '/medico/resumen', etiqueta: 'Resumen', icono: LayoutDashboard, roles: ['medico', 'staff'], exacto: true },
  { to: '/medico/pacientes', etiqueta: 'Pacientes', icono: Users, roles: ['medico', 'staff'] },
  { to: '/medico/composicion-corporal', etiqueta: 'Composición corporal', icono: Activity, roles: ['medico', 'staff'] },
  { to: '/medico/agenda', etiqueta: 'Agenda', icono: CalendarDays, roles: ['medico', 'staff'], exacto: true },
  { to: '/medico/agenda/configuracion', etiqueta: 'Configurar agenda', icono: Settings, roles: ['medico', 'staff'] },
  { to: '/medico/laboratorio', etiqueta: 'Laboratorio', icono: FlaskConical, roles: ['medico', 'staff'] },
  { to: '/medico/tipos-estudio', etiqueta: 'Tipos de estudio', icono: Layers, roles: ['medico', 'staff'] },
  { to: '/medico/usuarios', etiqueta: 'Usuarios', icono: ShieldCheck, roles: ['medico', 'staff'], soloAdmin: true },
  { to: '/medico/chat', etiqueta: 'Mensajes', icono: MessageCircle, roles: ['medico'] },
];

const TITULOS = [
  { prefijo: '/medico/hoy', titulo: 'Hoy', sub: 'Citas médicas y de laboratorio' },
  { prefijo: '/medico/pacientes/', titulo: 'Expediente del paciente', sub: 'Historial clínico' },
  { prefijo: '/medico/pacientes', titulo: 'Pacientes', sub: 'Cartera de la unidad' },
  { prefijo: '/medico/composicion-corporal', titulo: 'Composición corporal', sub: 'Seguimiento de peso y bioimpedancia' },
  { prefijo: '/medico/agenda/configuracion', titulo: 'Configurar agenda', sub: 'Agenda médica y laboratorio' },
  { prefijo: '/medico/agenda', titulo: 'Agenda', sub: 'Citas médicas y laboratorio' },
  { prefijo: '/medico/laboratorio', titulo: 'Laboratorio clínico', sub: 'Exámenes y resultados' },
  { prefijo: '/medico/tipos-estudio', titulo: 'Tipos de estudio', sub: 'Catálogo del motor clínico' },
  { prefijo: '/medico/usuarios', titulo: 'Usuarios', sub: 'Cuentas del equipo clínico' },
  { prefijo: '/medico/chat', titulo: 'Mensajes', sub: 'Comunicación con pacientes' },
  { prefijo: '/medico/resumen', titulo: 'Resumen', sub: 'Vista general de la unidad' },
  { prefijo: '/medico', titulo: 'Resumen', sub: 'Vista general de la unidad' },
];

function tituloDeRuta(pathname) {
  return TITULOS.find((item) => pathname.startsWith(item.prefijo)) ?? TITULOS[TITULOS.length - 1];
}

function ContenidoSidebar({ items, noLeidos, usuario, onCerrarSesion, onNavegar }) {
  return (
    <>
      <div className="relative px-5 pb-6 pt-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top_left,_rgba(127,14,29,0.45),_transparent_70%)]" />
        <div className="relative">
          <Logo variante="oscuro" />
        </div>
      </div>

      <div className="relative px-3">
        <p className="px-3 pb-2 text-[10px] font-medium text-white/40">Portal médico</p>
        <nav className="space-y-0.5" aria-label="Navegación principal">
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
                  `group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-white/65 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icono
                      size={17}
                      strokeWidth={isActive ? 2.1 : 1.8}
                      className={isActive ? 'text-white' : 'text-white/50 group-hover:text-white/75'}
                    />
                    <span className="flex-1">{item.etiqueta}</span>
                    {insignia > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-papel px-1.5 text-[10px] font-bold text-carmesi">
                        {insignia}
                      </span>
                    )}
                    {isActive && <ChevronRight size={14} className="text-white/60" />}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <div className="rounded-xl bg-white/[0.04] p-3.5 ring-1 ring-inset ring-white/10">
          <div className="flex items-center gap-2 text-white/90">
            <MapPin size={13} />
            <span className="text-xs font-semibold">Sede Principal</span>
          </div>
          <p className="mt-0.5 pl-5 text-[11px] text-white/50">Hospital Metropolitano del Norte, Piso 2 consultorio 45</p>

          <div className="mt-3 flex items-center gap-2.5 border-t border-white/10 pt-3">
            <Avatar nombre={usuario?.nombre} tamano="sm" className="ring-white/20" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{usuario?.nombre}</p>
              <p className="truncate text-[10px] text-white/55">{usuario?.cargo}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCerrarSesion}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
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
  const { usuario, esMedico, esStaff, esAdmin, logout } = useAuth();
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

  const items = NAV.filter(
    (item) =>
      item.roles.includes(esMedico ? 'medico' : esStaff ? 'staff' : 'paciente') &&
      (!item.soloAdmin || esAdmin)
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
    <div className="min-h-dvh bg-papel">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-hidden bg-tinta lg:flex">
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
            className="absolute inset-0 cursor-default bg-tinta/60 backdrop-blur-sm"
            onClick={() => setMenuAbierto(false)}
            aria-label="Cerrar menú"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col overflow-hidden bg-tinta shadow-2xl animar-entrada">
            <button
              type="button"
              onClick={() => setMenuAbierto(false)}
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-xl bg-white/5 text-white/80 hover:bg-white/10 hover:text-white"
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

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 bg-tinta text-white shadow-sm">
          <div className="flex h-14 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              className="-ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium leading-none text-white/50">{sub}</p>
              <h1 className="mt-0.5 truncate text-sm font-semibold text-white sm:text-[15px]">
                {titulo}
              </h1>
            </div>

            <div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/70 xl:flex">
              <CalendarDays size={13} className="text-papel/80" />
              {fechaLarga(new Date())}
            </div>

            <CampanaNotificaciones oscuro />

            <div className="hidden items-center gap-2.5 border-l border-white/10 pl-3 sm:flex">
              <Avatar nombre={usuario?.nombre} tamano="sm" className="ring-white/20" />
              <div className="max-w-[150px]">
                <p className="truncate text-xs font-semibold text-white">{usuario?.nombre}</p>
                <p className="truncate text-[10px] text-white/55">{usuario?.cargo}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={cerrarSesion}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 px-3 pb-3 sm:px-4 sm:pb-4 lg:pl-64">
        <BannerCookies fija={false} />
        <VentanaNotificacionesPush fija={false} />
      </div>
    </div>
  );
}
