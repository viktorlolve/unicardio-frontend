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

const CODIGOS_AREA = ['412', '422', '414', '424', '416', '426'];

const FORMULARIO_INICIAL = {
  cedula: '',
  nombre: '',
  email: '',
  codigoArea: CODIGOS_AREA[0],
  telefono: '', // resto del número móvil (7 dígitos)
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
  const [erroresCampos, setErroresCampos] = useState({});

  if (usuario) {
    return <Navigate to={usuario.rol === 'paciente' ? '/paciente' : '/medico'} replace />;
  }

  const soloDigitos = (valor) => String(valor).replace(/\D/g, '');

  const cambiar = (campo, valor) => {
    let siguiente = valor;

    // limpiar error de campo al escribir en él
    if (erroresCampos[campo]) {
      setErroresCampos((previo) => {
        const copia = { ...previo };
        delete copia[campo];
        return copia;
      });
    }
    if (error) setError('');

    if (campo === 'cedula') {
      siguiente = String(valor).toUpperCase().replace(/[^VE0-9]/g, '');
    } else if (campo === 'password' || campo === 'confirmar') {
      siguiente = String(valor).toUpperCase().replace(/[^A-Z0-9]/g, '');
    }

    setFormulario((previo) => ({ ...previo, [campo]: siguiente }));
  };

  const mascaraFecha = (valor) => {
    const digitos = soloDigitos(valor);
    if (digitos.length <= 2) return digitos;
    if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
    return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4, 8)}`;
  };

  const parsearFechaISO = (ddmmaaaa) => {
    const digitos = soloDigitos(ddmmaaaa);
    if (digitos.length !== 8) return null;
    const dia = digitos.slice(0, 2);
    const mes = digitos.slice(2, 4);
    const anio = digitos.slice(4, 8);
    return `${anio}-${mes}-${dia}`;
  };

  const registrar = async (evento) => {
    evento.preventDefault();
    const nuevosErrores = {};

    const cedula = formulario.cedula.trim().toUpperCase();
    if (!cedula) {
      nuevosErrores.cedula = 'Ingrese su cédula de identidad.';
    } else if (!/^[VE]\d{6,9}$/.test(cedula)) {
      nuevosErrores.cedula = 'La cédula debe iniciar con V o E seguida de 6 a 9 dígitos.';
    }

    if (!formulario.nombre.trim()) {
      nuevosErrores.nombre = 'Ingrese su nombre completo.';
    }

    if (!formulario.email.trim()) {
      nuevosErrores.email = 'Ingrese un correo electrónico.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email.trim())) {
      nuevosErrores.email = 'Ingrese un correo electrónico válido.';
    }

    const fechaISO = formulario.fecha_nacimiento
      ? parsearFechaISO(formulario.fecha_nacimiento)
      : null;
    if (!formulario.fecha_nacimiento || !fechaISO) {
      nuevosErrores.fecha_nacimiento =
        'Ingrese su fecha de nacimiento (dd/mm/aaaa).';
    } else {
      const hoy = hoyISO();
      if (fechaISO < '1910-01-01') {
        nuevosErrores.fecha_nacimiento =
          'La fecha de nacimiento no puede ser anterior a 01/01/1910.';
      } else if (fechaISO > hoy) {
        nuevosErrores.fecha_nacimiento =
          'La fecha de nacimiento no puede ser futura.';
      }
    }

    // Teléfono opcional
    let telefonoEnvio = undefined;
    if (formulario.telefono.trim()) {
      const digitosTel = soloDigitos(formulario.telefono);
      if (!CODIGOS_AREA.includes(formulario.codigoArea)) {
        nuevosErrores.telefono = 'Seleccione un código de área válido.';
      } else if (digitosTel.length !== 7) {
        nuevosErrores.telefono = 'El número móvil debe tener 7 dígitos.';
      } else {
        telefonoEnvio = `+58 ${formulario.codigoArea} ${digitosTel}`;
      }
    }

    const password = formulario.password;
    if (!password) {
      nuevosErrores.password = 'Ingrese una contraseña.';
    } else if (!/^[A-Z0-9]{8,}$/.test(password)) {
      nuevosErrores.password =
        'Mínimo 8 caracteres alfanuméricos (se guarda en mayúscula).';
    }

    if (password !== formulario.confirmar) {
      nuevosErrores.confirmar = 'Las contraseñas no coinciden.';
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErroresCampos(nuevosErrores);
      setError('Corrija los campos marcados.');
      return;
    }

    setErroresCampos({});
    setError('');
    setCargando(true);
    try {
      await registrarPaciente({
        cedula,
        nombre: formulario.nombre.trim(),
        email: formulario.email.trim(),
        telefono: telefonoEnvio,
        fecha_nacimiento: fechaISO,
        password,
      });
      navigate('/paciente', { replace: true });
    } catch (err) {
      if (err.detalles && Array.isArray(err.detalles)) {
        const detalles = {};
        for (const d of err.detalles) {
          if (d.campo) detalles[d.campo] = d.mensaje;
        }
        setErroresCampos(detalles);
        setError(Object.values(detalles)[0] || 'Error al registrar.');
      } else {
        setError(err.message);
      }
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
                Ingrese su cédula tal como aparece en su documento (ej. V12345678).
              </li>
              <li className="flex items-start gap-2.5">
                <LockKeyhole size={17} className="mt-0.5 shrink-0 text-carmesi" />
                Elija una contraseña de al menos 8 caracteres alfanuméricos.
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
                      maxLength="10"
                    />
                  </div>
                  {erroresCampos.cedula && (
                    <p className="mt-1 text-xs text-alerta-clinica">
                      {erroresCampos.cedula}
                    </p>
                  )}
                </div>
                <div>
                  <label className="label" htmlFor="reg-nacimiento">
                    Fecha de nacimiento
                  </label>
                  <div className="relative">
                    <input
                      id="reg-nacimiento"
                      type="text"
                      className="input"
                      value={formulario.fecha_nacimiento}
                      onChange={(evento) =>
                        cambiar('fecha_nacimiento', mascaraFecha(evento.target.value))
                      }
                      placeholder="dd/mm/aaaa"
                      maxLength="10"
                    />
                  </div>
                  {erroresCampos.fecha_nacimiento && (
                    <p className="mt-1 text-xs text-alerta-clinica">
                      {erroresCampos.fecha_nacimiento}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-tinta/50">
                    Formato dd/mm/aaaa. Año mínimo: 1910.
                  </p>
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
                {erroresCampos.nombre && (
                  <p className="mt-1 text-xs text-alerta-clinica">
                    {erroresCampos.nombre}
                  </p>
                )}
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
                  {erroresCampos.email && (
                    <p className="mt-1 text-xs text-alerta-clinica">
                      {erroresCampos.email}
                    </p>
                  )}
                </div>
                <div>
                  <label className="label" htmlFor="reg-codigo-area">
                    Código de área
                  </label>
                  <select
                    id="reg-codigo-area"
                    className="input"
                    value={formulario.codigoArea}
                    onChange={(evento) => cambiar('codigoArea', evento.target.value)}
                  >
                    {CODIGOS_AREA.map((cod) => (
                      <option key={cod} value={cod}>
                        {cod}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="label" htmlFor="reg-telefono">
                  Teléfono
                </label>
                <div className="relative flex items-center gap-2 pl-10">
                  <span className="text-tinta/40 text-sm font-mono">+58</span>
                  <input
                    id="reg-telefono"
                    className="input"
                    value={formulario.telefono}
                    onChange={(evento) =>
                      cambiar('telefono', soloDigitos(evento.target.value))
                    }
                    placeholder="1234567"
                    autoComplete="tel"
                    maxLength="7"
                  />
                </div>
                <p className="mt-1 text-[11px] text-tinta/50">
                  Móvil de Venezuela. 7 dígitos después del código de área.
                </p>
                {erroresCampos.telefono && (
                  <p className="mt-1 text-xs text-alerta-clinica">
                    {erroresCampos.telefono}
                  </p>
                )}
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
                  <p className="mt-1 text-[11px] text-tinta/50">
                    Alfanumérico simple. Se convierte a mayúscula al escribir.
                  </p>
                  {erroresCampos.password && (
                    <p className="mt-1 text-xs text-alerta-clinica">
                      {erroresCampos.password}
                    </p>
                  )}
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
                  {erroresCampos.confirmar && (
                    <p className="mt-1 text-xs text-alerta-clinica">
                      {erroresCampos.confirmar}
                    </p>
                  )}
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

            {/* TODO (después): campos médicos
            - Solicitudes médicas / estudios previos
            - Elección de médico regente
            - Información de tratamiento activo
            */}
          </section>
        </div>
      </main>
    </div>
  );
}
