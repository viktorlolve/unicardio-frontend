import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  IdCard,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { api } from '../services/api.js';

const FORMULARIO_INICIAL = {
  cedula: '',
  email: '',
  password: '',
  confirmar: '',
};

export default function ActivarCuenta() {
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [activada, setActivada] = useState(null);

  const cambiar = (campo, valor) => {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
    if (error) setError('');
  };

  const activar = async (evento) => {
    evento.preventDefault();
    if (!formulario.cedula.trim()) {
      setError('Ingrese su cédula de identidad.');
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
      const body = {
        cedula: formulario.cedula.trim(),
        password: formulario.password,
      };
      if (formulario.email.trim()) body.email = formulario.email.trim();
      const respuesta = await api('/auth/activar-cuenta', {
        method: 'POST',
        body,
        token: null,
      });
      setActivada(respuesta);
      setFormulario(FORMULARIO_INICIAL);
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
              Activación de cuenta
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-tinta">
              Active su acceso al portal
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-tinta/60">
              Si la unidad ya creó su ficha clínica, solo falta que usted defina su
              contraseña. Use la misma cédula con la que fue registrado.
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
                Solo usted puede definir su contraseña; el personal de la unidad nunca la
                conoce.
              </li>
            </ul>
          </section>

          <section className="card mx-auto w-full max-w-lg p-6 sm:p-8">
            <div className="lg:hidden">
              <p className="eyebrow">Activación de cuenta</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
                Active su acceso
              </h1>
            </div>
            <div className="hidden lg:block">
              <p className="eyebrow">Datos de la ficha</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-tinta">
                Cree su contraseña
              </h2>
            </div>
            <p className="mt-2 text-sm text-tinta/60">
              La cédula debe coincidir con la ficha pre-registrada por la unidad.
            </p>

            {activada ? (
              <div className="mt-6 space-y-5">
                <div className="flex items-center gap-3 rounded-2xl bg-cat-consulta-bg/60 px-4 py-3 ring-1 ring-inset ring-cat-consulta/15">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-consulta-bg text-cat-consulta">
                    <CheckCircle2 size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-tinta">Cuenta activada</p>
                    <p className="mt-0.5 text-xs leading-snug text-tinta/60">
                      {activada.mensaje ||
                        'Ya puede iniciar sesión con su cédula y la contraseña que acaba de definir.'}
                    </p>
                  </div>
                </div>
                <Link to="/login" className="btn-primary w-full py-3">
                  Ir al inicio de sesión
                  <ArrowRight size={17} />
                </Link>
              </div>
            ) : (
              <form onSubmit={activar} className="mt-6 space-y-4">
                <div>
                  <label className="label" htmlFor="act-cedula">
                    Cédula
                  </label>
                  <div className="relative">
                    <IdCard
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="act-cedula"
                      className="input pl-10"
                      value={formulario.cedula}
                      onChange={(evento) => cambiar('cedula', evento.target.value)}
                      placeholder="V12345678"
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="act-email">
                    Correo electrónico <span className="font-normal text-tinta/45">(opcional)</span>
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="act-email"
                      type="email"
                      className="input pl-10"
                      value={formulario.email}
                      onChange={(evento) => cambiar('email', evento.target.value)}
                      placeholder="nombre@correo.com"
                      autoComplete="email"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-tinta/50">
                    Complete el correo si la ficha se creó sin uno.
                  </p>
                </div>

                <div>
                  <label className="label" htmlFor="act-password">
                    Contraseña
                  </label>
                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="act-password"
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
                  <label className="label" htmlFor="act-confirmar">
                    Confirmar contraseña
                  </label>
                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
                    />
                    <input
                      id="act-confirmar"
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
                      Activando cuenta…
                    </>
                  ) : (
                    <>
                      Activar mi cuenta
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>
            )}

            {!activada && (
              <p className="mt-4 text-center text-[11px] leading-relaxed text-tinta/50">
                ¿Aún no tiene una ficha creada por la unidad?{' '}
                <Link
                  to="/registro"
                  className="font-bold text-carmesi transition hover:text-carmesi-oscuro"
                >
                  Regístrese como paciente
                </Link>
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
