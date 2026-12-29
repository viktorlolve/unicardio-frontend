import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  CalendarPlus,
  ChevronDown,
  FileText,
  FlaskConical,
  HeartPulse,
  Home,
  LogOut,
  MessageCircle,
  Pill,
  ShieldCheck,
  TestTube,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Avatar from '../components/Avatar.jsx';
import BarraInferior from '../components/BarraInferior.jsx';
import BannerCookies from '../components/BannerCookies.jsx';
import CampanaNotificaciones from '../components/CampanaNotificaciones.jsx';
import VentanaNotificacionesPush from '../components/VentanaNotificacionesPush.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useFetch } from '../hooks/useFetch.js';

const NAV_DESKTOP = [
  { to: '/paciente', etiqueta: 'Inicio', icono: Home, exacto: true },
  {
    id: 'citas',
    etiqueta: 'Citas',
    icono: CalendarDays,
    paginas: [
      {
        to: '/paciente/citas',
        etiqueta: 'Mis citas',
        detalle: 'Consultas médicas y de laboratorio',
        icono: CalendarDays,
      },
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
    id: 'salud',
    etiqueta: 'Mi salud',
    icono: HeartPulse,
    paginas: [
      {
        to: '/paciente/estudios',
        etiqueta: 'Estudios',
        detalle: 'Resultados, informes y evolución',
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
  { to: '/paciente/chat', etiqueta: 'Mensajes', icono: MessageCircle },
];

const NAV_INFERIOR = [
  { to: '/paciente', etiqueta: 'Inicio', icono: Home, exacto: true },
  { to: '/paciente/citas', etiqueta: 'Mis citas', icono: CalendarDays },
  { to: '/paciente/estudios', etiqueta: 'Estudios', icono: FlaskConical },
  { to: '/paciente/chat', etiqueta: 'Mensajes', icono: MessageCircle },
];

export default function LayoutPaciente() {
  const { usuario, logout } = useAuth();
  const location = useLocation();
  const navRef = useRef(null);
  const [menuAbierto, setMenuAbierto] = useState(null);
  const { datos: conversaciones } = useFetch('/conversaciones/mias', { intervalo: 30000 });
  const noLeidos = (conversaciones ?? []).reduce(
    (total, conversacion) => total + (conversacion.no_leidos || 0),
    0
  );

  useEffect(() => {
    setMenuAbierto(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuAbierto) return undefined;

    const alClicFuera = (evento) => {
      if (navRef.current && !navRef.current.contains(evento.target)) {
        setMenuAbierto(null);
      }
    };
    const alPulsarTecla = (evento) => {
      if (evento.key === 'Escape') setMenuAbierto(null);
    };

    document.addEventListener('mousedown', alClicFuera);
    document.addEventListener('keydown', alPulsarTecla);
    return () => {
      document.removeEventListener('mousedown', alClicFuera);
      document.removeEventListener('keydown', alPulsarTecla);
    };
  }, [menuAbierto]);

  const enlaceDirecto = (item) => {
    const Icono = item.icono;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.exacto}
        className={({ isActive }) =>
          `relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
            isActive
              ? 'bg-white text-carmesi shadow-sm ring-1 ring-linea/70'
              : 'text-tinta/60 hover:bg-white/70 hover:text-tinta'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Icono size={15} strokeWidth={isActive ? 2.2 : 1.8} />
            {item.etiqueta}
            {item.to === '/paciente/chat' && noLeidos > 0 && (
              <>
                <span className="sr-only">, {noLeidos} mensajes sin leer</span>
                <span className="dato-clinico grid h-4 min-w-4 place-items-center rounded-full bg-cat-imagen px-1 text-[9px] font-medium text-white">
                  {noLeidos}
                </span>
              </>
            )}
          </>
        )}
      </NavLink>
    );
  };

  const menuDesplegable = (grupo) => {
    const Icono = grupo.icono;
    const abierto = menuAbierto === grupo.id;
    const activo = grupo.paginas.some(
      (pagina) =>
        location.pathname === pagina.to || location.pathname.startsWith(`${pagina.to}/`)
    );

    return (
      <div key={grupo.id} className="relative">
        <button
          type="button"
          onClick={() => setMenuAbierto(abierto ? null : grupo.id)}
          aria-expanded={abierto}
          aria-haspopup="menu"
          aria-controls={`menu-${grupo.id}`}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
            activo || abierto
              ? 'bg-white text-carmesi shadow-sm ring-1 ring-linea/70'
              : 'text-tinta/60 hover:bg-white/70 hover:text-tinta'
          }`}
        >
          <Icono size={15} strokeWidth={activo || abierto ? 2.2 : 1.8} />
          {grupo.etiqueta}
          <ChevronDown
            size={13}
            className={`transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`}
          />
        </button>

        {abierto && (
          <div
            id={`menu-${grupo.id}`}
            role="menu"
            aria-label={grupo.etiqueta}
            className="animar-entrada absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-linea bg-white p-2 shadow-[0_24px_60px_-18px_rgba(33,26,27,0.35)]"
          >
            <p className="px-2 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-tinta/40">
              {grupo.etiqueta}
            </p>
            <div className="space-y-0.5">
              {grupo.paginas.map((pagina) => {
                const IconoPagina = pagina.icono;
                return (
                  <NavLink
                    key={pagina.to}
                    to={pagina.to}
                    role="menuitem"
                    onClick={() => setMenuAbierto(null)}
                    className={({ isActive }) =>
                      `group/item flex items-start gap-3 rounded-xl px-2.5 py-2 transition ${
                        isActive ? 'bg-carmesi/5' : 'hover:bg-papel'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ring-1 ring-inset transition ${
                            isActive
                              ? 'bg-carmesi text-white ring-carmesi/20'
                              : 'bg-papel text-tinta/55 ring-linea group-hover/item:bg-white group-hover/item:text-carmesi'
                          }`}
                        >
                          <IconoPagina size={15} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-xs font-semibold ${
                              isActive ? 'text-carmesi' : 'text-tinta'
                            }`}
                          >
                            {pagina.etiqueta}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-tinta/50">
                            {pagina.detalle}
                          </span>
                        </span>
                        {isActive && (
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-carmesi" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-dvh bg-papel">
      <header className="sticky top-0 z-30 border-b border-linea/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link to="/paciente" aria-label="Inicio" className="shrink-0">
            <Logo compacto className="sm:hidden" />
            <Logo className="hidden sm:block" />
          </Link>

          <nav
            ref={navRef}
            className="ml-4 hidden items-center gap-0.5 rounded-2xl bg-papel/70 p-1 ring-1 ring-inset ring-linea/70 lg:flex"
            aria-label="Navegación del paciente"
          >
            {NAV_DESKTOP.map((item) =>
              item.paginas ? menuDesplegable(item) : enlaceDirecto(item)
            )}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-cat-biometria-bg px-2.5 py-1 text-[10px] font-semibold text-cat-biometria ring-1 ring-inset ring-cat-biometria/15 md:inline-flex">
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

      <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-32 sm:px-6 sm:py-8 lg:pb-12">
        <Outlet />
      </main>

      <BarraInferior
        items={NAV_INFERIOR.map((item) =>
          item.to === '/paciente/chat' ? { ...item, insignia: noLeidos } : item
        )}
        menuTo="/paciente/menu"
        menuEtiqueta="Menú"
      />

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(100px+env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-2 px-3 sm:px-4 lg:bottom-0 lg:pb-4">
        <BannerCookies fija={false} />
        <VentanaNotificacionesPush fija={false} />
      </div>
    </div>
  );
}
