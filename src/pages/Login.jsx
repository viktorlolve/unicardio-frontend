import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  Eye,
  EyeOff,
  FlaskConical,
  IdCard,
  Loader2,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

const CUENTAS_DEMO = [
  {
    clave: 'medico',
    etiqueta: 'Dirección médica',
    nombre: 'Dr. Enrique Bujanda',
    email: 'ebujanda@unicardioha.com',
    password: 'Cardio2026*',
    icono: Stethoscope,
    clase: 'bg-carmesi/5 text-carmesi ring-carmesi/10',
  },
  {
    clave: 'staff',
    etiqueta: 'Laboratorio',
    nombre: 'Lic. Nathalie Bujanda',
    email: 'nbujanda@unicardioha.com',
    password: 'Lab2026*',
    icono: FlaskConical,
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/15',
  },
  {
    clave: 'paciente',
    etiqueta: 'Paciente',
    nombre: 'María González',
    email: 'paciente@unicardioha.com',
    password: 'Paciente2026*',
    icono: UserRound,
    clase: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/15',
  },
];

const BENEFICIOS = [
  { icono: CalendarCheck2, texto: 'Agenda y confirmación de citas en un solo lugar' },
  { icono: FlaskConical, texto: 'Resultados de laboratorio con valores fuera de rango señalados' },
  { icono: MessageCircle, texto: 'Comunicación directa y segura con su médico' },
  { icono: ShieldCheck, texto: 'Historial clínico protegido y con acceso por roles' },
];

export default function Login() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [cuentaActiva, setCuentaActiva] = useState(null);
  const [error, setError] = useState('');

  if (usuario) {
    return <Navigate to={usuario.rol === 'paciente' ? '/paciente' : '/medico'} replace />;
  }

  const irAlPortal = (perfil) => {
    navigate(perfil.rol === 'paciente' ? '/paciente' : '/medico', { replace: true });
  };

  const ingresar = async (evento) => {
    evento?.preventDefault();
    if (!email.trim() || !password) {
      setError('Ingrese su correo o cédula y su contraseña.');
      return;
    }
    setCargando(true);
    setError('');
    try {
      const perfil = await login(email.trim(), password);
      irAlPortal(perfil);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
      setCuentaActiva(null);
    }
  };

  const entrarDemo = async (cuenta) => {
    if (cargando) return;
    setEmail(cuenta.email);
    setPassword(cuenta.password);
    setError('');
    setCargando(true);
    setCuentaActiva(cuenta.clave);
    try {
      const perfil = await login(cuenta.email, cuenta.password);
      irAlPortal(perfil);
    } catch (err) {
      setError(err.message);
      setCargando(false);
      setCuentaActiva(null);
    }
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-tinta p-10 text-white lg:flex lg:flex-col xl:p-14">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-carmesi/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-carmesi/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:52px_52px]" />

        <div className="relative">
          <Logo variante="oscuro" />
        </div>

        <div className="relative mt-14 max-w-xl xl:mt-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-papel" />
            Unidad Cardiovascular e Hipertensión Arterial
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight xl:text-[3.4rem]">
            Cuidamos tu corazón.
            <br />
            <span className="text-white/85">Conectamos tu salud.</span>
          </h1>

          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/75">
            La plataforma clínica de la unidad: agenda, historial, laboratorio y
            comunicación médico-paciente, en un solo espacio seguro.
          </p>

          <ul className="mt-8 space-y-3.5">
            {BENEFICIOS.map((beneficio) => {
              const Icono = beneficio.icono;
              return (
                <li key={beneficio.texto} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-white/85 ring-1 ring-inset ring-white/10">
                    <Icono size={15} strokeWidth={2} />
                  </span>
                  <span className="pt-1.5 text-sm font-medium leading-snug text-white/85">
                    {beneficio.texto}
                  </span>
                </li>
              );
            })}
          </ul>

          <svg
            viewBox="0 0 620 90"
            className="mt-10 w-full max-w-lg text-white/45"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 50h86l14-24 20 52 17-40 14 12h48l16-30 22 58 17-44 13 16h82l15-26 21 54 18-42 14 14h88l14-24 20 52 17-40 14 12h60"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="relative mt-auto pt-12">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
            <p className="text-[10px] font-semibold text-white/55">
              Equipo de la unidad
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2.5">
                <Avatar nombre="Dr. Enrique Bujanda" tamano="sm" className="ring-white/20" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">Dr. Enrique Bujanda</p>
                  <p className="truncate text-[10px] text-white/65">
                    Director médico · Cardiólogo
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Avatar nombre="Lic. Nathalie Bujanda" tamano="sm" className="ring-white/20" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">Lic. Nathalie Bujanda</p>
                  <p className="truncate text-[10px] text-white/65">
                    Bioanalista · Laboratorio clínico
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex min-h-dvh items-center justify-center bg-papel px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <p className="eyebrow">Portal clínico</p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-tinta sm:text-[1.7rem]">
            Bienvenido de nuevo
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-tinta/60">
            Ingrese con las credenciales asignadas por la unidad.
          </p>

          <form onSubmit={ingresar} className="mt-7 space-y-4">
            <div>
              <label className="label" htmlFor="email">
                Correo o cédula
              </label>
              <div className="relative">
                <IdCard
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                />
                <input
                  id="email"
                  type="text"
                  autoComplete="username"
                  value={email}
                  onChange={(evento) => {
                    setEmail(evento.target.value);
                    if (error) setError('');
                  }}
                  placeholder="nombre@unicardioha.com o V12345678"
                  className={`input pl-10 ${error ? 'input-error' : ''}`}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">
                Contraseña
              </label>
              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                />
                <input
                  id="password"
                  type={verPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(evento) => {
                    setPassword(evento.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••••••"
                  className={`input px-10 ${error ? 'input-error' : ''}`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setVerPassword((valor) => !valor)}
                  className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-tinta/40 transition hover:bg-linea/50 hover:text-tinta/80"
                  aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {verPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica"
              >
                <span aria-hidden="true">⚠</span>
                {error}
              </p>
            )}

            <button type="submit" disabled={cargando} className="btn-primary w-full py-3">
              {cargando && !cuentaActiva ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Ingresando…
                </>
              ) : (
                <>
                  Ingresar al portal
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p className="mt-3 text-center text-xs text-tinta/60">
            ¿Primera vez en el portal?{' '}
            <Link
              to="/registro"
              className="font-bold text-carmesi transition hover:text-carmesi-oscuro"
            >
              Cree su cuenta de paciente
            </Link>
          </p>
          <p className="mt-1.5 text-center text-xs text-tinta/60">
            ¿La unidad ya creó su ficha?{' '}
            <Link
              to="/activar-cuenta"
              className="font-bold text-carmesi transition hover:text-carmesi-oscuro"
            >
              Active su cuenta aquí
            </Link>
          </p>

          <div className="my-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-linea/50" />
            <span className="text-[10px] font-semibold text-tinta/50">
              Accesos de demostración
            </span>
            <span className="h-px flex-1 bg-linea/50" />
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {CUENTAS_DEMO.map((cuenta) => {
              const Icono = cuenta.icono;
              const activa = cuentaActiva === cuenta.clave;
              return (
                <button
                  key={cuenta.clave}
                  type="button"
                  onClick={() => entrarDemo(cuenta)}
                  disabled={cargando}
                  className="group flex items-center gap-2.5 rounded-2xl border border-linea bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-carmesi/15 hover:shadow-md disabled:opacity-60 sm:flex-col sm:items-start sm:gap-2"
                  title={`Entrar como ${cuenta.nombre}`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ring-1 ring-inset ${cuenta.clase}`}
                  >
                    {activa ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Icono size={15} />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-semibold text-tinta/50">
                      {cuenta.etiqueta}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-semibold text-tinta">
                      {cuenta.nombre}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-center text-[11px] text-tinta/50">
            Un clic para probar cada perfil con datos de demostración.
          </p>

          <div className="mt-7 flex items-start gap-2.5 rounded-xl bg-white px-3.5 py-3 text-[11px] leading-relaxed text-tinta/60 ring-1 ring-linea">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-carmesi" />
            <p>
              Acceso protegido. No comparta sus credenciales. Si olvidó su contraseña,
              contacte a la coordinación de la unidad.
            </p>
          </div>

          <p className="mt-8 text-center text-[11px] font-medium text-tinta/50">
            © 2026 UnicardioHA · Unidad Cardiovascular e Hipertensión Arterial
          </p>
        </div>
      </section>
    </div>
  );
}

