import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  IdCard,
  Loader2,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { hoyISO } from '../utils/formato.js';

const FORMULARIO_INICIAL = {
  cedula: '',
  nombre: '',
  email: '',
  telefono: '',
  fecha_nacimiento: '',
  password: '',
  confirmar: '',
};

export default function RegistroPaciente() {
  const { usuario, registrarPaciente } = useAuth();
  const navigate = useNavigate();
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  if (usuario) {
    return <Navigate to={usuario.rol === 'paciente' ? '/paciente' : '/medico'} replace />;
  }

  const cambiar = (campo, valor) => {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
    if (error) setError('');
  };

  const registrar = async (evento) => {
    evento.preventDefault();
    if (!formulario.cedula.trim()) {
      setError('Ingrese su cédula de identidad.');
      return;
    }
    if (!formulario.nombre.trim()) {
      setError('Ingrese su nombre completo.');
      return;
    }
    if (!formulario.email.trim()) {
      setError('Ingrese un correo electrónico.');
      return;
    }
    if (formulario.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (formulario.password !== formulario.confirmar) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);
    setError('');
    try {
      await registrarPaciente({
        cedula: formulario.cedula,
        nombre: formulario.nombre,
        email: formulario.email,
        telefono: formulario.telefono || undefined,
        fecha_nacimiento: formulario.fecha_nacimiento || undefined,
        password: formulario.password,
      });
      navigate('/paciente', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-papel">
      <header className="border-b border-linea bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-tinta/60 transition hover:text-tinta"
          >
            <ArrowLeft size={15} />
            Volver al ingreso
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-8 sm:px-6">
        <div className="grid w-full gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <section className="hidden lg:block">
            <span className="inline-flex items-center gap-2 rounded-full bg-carmesi/5 px-3 py-1.5 text-[11px] font-semibold text-carmesi ring-1 ring-inset ring-carmesi/10">
              <ShieldCheck size={12} />
              Registro de pacientes
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-tinta">
              Cree su cuenta una sola vez
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-tinta/60">
              Su cédula será su usuario para entrar al portal. Desde aquí podrá solicitar
              citas, consultar sus estudios visibles y comunicarse con la unidad.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-tinta/70">
              <li className="flex items-start gap-2.5">
                <IdCard size={17} className="mt-0.5 shrink-0 text-carmesi" />
                Ingrese su cédula tal como aparece en su documento.
              </li>
              <li className="flex items-start gap-2.5">
                <LockKeyhole size={17} className="mt-0.5 shrink-0 text-carmesi" />
                Elija una contraseña de al menos 8 caracteres.
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-carmesi" />
                Su ficha clínica técnica nunca se muestra en el portal del paciente.
              </li>
            </ul>
          </section>

          <section className="card mx-auto w-full max-w-lg p-6 sm:p-8">
            <div className="lg:hidden">
              <p className="eyebrow">Registro de pacientes</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
                Cree su cuenta
              </h1>
            </div>
            <div className="hidden lg:block">
              <p className="eyebrow">Datos personales</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-tinta">
                Complete su registro
              </h2>
            </div>
            <p className="mt-2 text-sm text-tinta/60">
              Todos los campos marcados son obligatorios.
            </p>

            <form onSubmit={registrar} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="reg-cedula">
                    Cédula
                  </label>
                  <div className="relative">
                    <IdCard
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="reg-cedula"
                      className="input pl-10"
                      value={formulario.cedula}
                      onChange={(evento) => cambiar('cedula', evento.target.value)}
                      placeholder="V12345678"
                      autoComplete="off"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="reg-nacimiento">
                    Fecha de nacimiento
                  </label>
                  <input
                    id="reg-nacimiento"
                    type="date"
                    max={hoyISO()}
                    className="input"
                    value={formulario.fecha_nacimiento}
                    onChange={(evento) => cambiar('fecha_nacimiento', evento.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="reg-nombre">
                  Nombre completo
                </label>
                <div className="relative">
                  <UserRound
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                  />
                  <input
                    id="reg-nombre"
                    className="input pl-10"
                    value={formulario.nombre}
                    onChange={(evento) => cambiar('nombre', evento.target.value)}
                    placeholder="Nombre y apellido"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="reg-email">
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="reg-email"
                      type="email"
                      className="input pl-10"
                      value={formulario.email}
                      onChange={(evento) => cambiar('email', evento.target.value)}
                      placeholder="nombre@correo.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="reg-telefono">
                    Teléfono
                  </label>
                  <div className="relative">
                    <Phone
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="reg-telefono"
                      className="input pl-10"
                      value={formulario.telefono}
                      onChange={(evento) => cambiar('telefono', evento.target.value)}
                      placeholder="+58 412-000-0000"
                      autoComplete="tel"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="reg-password">
                    Contraseña
                  </label>
                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="reg-password"
                      type={verPassword ? 'text' : 'password'}
                      className="input px-10"
                      value={formulario.password}
                      onChange={(evento) => cambiar('password', evento.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      autoComplete="new-password"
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
                <div>
                  <label className="label" htmlFor="reg-confirmar">
                    Confirmar contraseña
                  </label>
                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="reg-confirmar"
                      type={verPassword ? 'text' : 'password'}
                      className="input pl-10"
                      value={formulario.confirmar}
                      onChange={(evento) => cambiar('confirmar', evento.target.value)}
                      placeholder="Repita la contraseña"
                      autoComplete="new-password"
                      required
                    />
                  </div>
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
                {cargando ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Creando cuenta…
                  </>
                ) : (
                  <>
                    Crear mi cuenta
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-tinta/50">
              Si la unidad ya creó su ficha, no necesita llenar este formulario:{' '}
              <Link
                to="/activar-cuenta"
                className="font-bold text-carmesi transition hover:text-carmesi-oscuro"
              >
                active su cuenta con su cédula
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

