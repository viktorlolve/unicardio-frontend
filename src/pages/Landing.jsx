import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  FlaskConical,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  UserRoundPlus,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import BannerCookies from '../components/BannerCookies.jsx';
import CalendarioDisponibilidad from '../components/CalendarioDisponibilidad.jsx';
import TablaPrecios from '../components/TablaPrecios.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

const CONTACTO = {
  direccion: 'Sede principal · Naguanagua, Carabobo',
  telefono: '+58 414-4284844',
  correo: 'contacto@unicardioha.com',
};

const EQUIPO = [
  {
    nombre: 'Dr. Enrique Bujanda',
    cargo: 'Cardiólogo · Dirección médica',
    detalle:
      'Evaluación cardiovascular integral, hipertensión arterial y seguimiento clínico personalizado.',
    icono: Stethoscope,
    clase: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/15',
    colorCargo: 'text-cat-consulta',
  },
  {
    nombre: 'Lic. Nathalie Bujanda',
    cargo: 'Bioanalista · Laboratorio clínico',
    detalle:
      'Procesamiento de exámenes de laboratorio con resultados oportunos y confiables.',
    icono: FlaskConical,
    clase: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/15',
    colorCargo: 'text-cat-laboratorio',
  },
];

const VENTAJAS = [
  {
    icono: CalendarCheck2,
    titulo: 'Cita de laboratorio por día',
    detalle: 'Elige el día con cupo disponible y recibe confirmación inmediata.',
  },
  {
    icono: Clock3,
    titulo: 'Atención organizada',
    detalle: 'Controlamos el cupo diario para brindar una atención sin aglomeraciones.',
  },
  {
    icono: ShieldCheck,
    titulo: 'Datos protegidos',
    detalle: 'Tu información clínica se gestiona de forma segura en el portal del paciente.',
  },
];

export default function Landing() {
  const { usuario } = useAuth();

  const rutaPortal = usuario
    ? usuario.rol === 'paciente'
      ? '/paciente'
      : '/medico'
    : '/login';

  const rutaSolicitar = usuario
    ? usuario.rol === 'paciente'
      ? '/paciente/solicitar-laboratorio'
      : '/medico/agenda?tab=laboratorio'
    : '/login';

  return (
    <div className="min-h-dvh bg-papel">
      <header className="sticky top-0 z-40 border-b border-linea bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" aria-label="Inicio UnicardioHA">
            <Logo compacto className="sm:hidden" />
            <Logo className="hidden sm:block" />
          </Link>

          <nav
            className="ml-auto hidden items-center gap-1 md:flex"
            aria-label="Secciones de la página"
          >
            <a
              href="#unidad"
              className="rounded-xl px-3 py-2 text-xs font-semibold text-tinta/60 transition hover:bg-tinta/[0.03] hover:text-tinta"
            >
              La unidad
            </a>
            <a
              href="#disponibilidad"
              className="rounded-xl px-3 py-2 text-xs font-semibold text-tinta/60 transition hover:bg-tinta/[0.03] hover:text-tinta"
            >
              Disponibilidad
            </a>
            <a
              href="#precios"
              className="rounded-xl px-3 py-2 text-xs font-semibold text-tinta/60 transition hover:bg-tinta/[0.03] hover:text-tinta"
            >
              Precios
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-4">
            {usuario ? (
              <Link to={rutaPortal} className="btn-primary btn-sm">
                Ir a mi portal
                <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost btn-sm">
                  Iniciar sesión
                </Link>
                <Link to="/registro" className="btn-primary btn-sm">
                  Registrarme
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-carmesi-oscuro via-carmesi-oscuro to-carmesi text-white">
          <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 right-0 h-[26rem] w-[26rem] rounded-full bg-white/5 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:52px_52px]" />

          <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-papel" />
                Unidad Cardiovascular e Hipertensión Arterial
              </span>

              <h1 className="mt-6 font-marketing text-4xl font-black uppercase leading-[1.04] tracking-tight sm:text-5xl">
                Cuidamos tu corazón,
                <span className="block text-white/85">con atención cercana y oportuna.</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                Consulta cardiológica, laboratorio clínico y seguimiento de pacientes en un
                solo lugar. Agenda tu cita de laboratorio en línea, revisa la disponibilidad
                del mes y conoce nuestros precios antes de tu visita.
              </p>

              <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  to={rutaSolicitar}
                  className="btn bg-white px-5 py-3 text-sm font-semibold text-carmesi shadow-sm hover:bg-papel active:scale-[0.99]"
                >
                  <CalendarCheck2 size={17} />
                  Solicitar cita
                </Link>
                {usuario ? (
                  <Link
                    to={rutaPortal}
                    className="btn border border-white/25 bg-white/5 px-5 py-3 text-sm text-white hover:bg-white/10"
                  >
                    Ir a mi portal
                    <ArrowRight size={16} />
                  </Link>
                ) : (
                  <Link
                    to="/registro"
                    className="btn border border-white/25 bg-white/5 px-5 py-3 text-sm text-white hover:bg-white/10"
                  >
                    <UserRoundPlus size={17} />
                    Registrarme
                  </Link>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-white/75">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-white/90" />
                  Confirmación inmediata de citas de laboratorio
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-white/90" />
                  Portal seguro para pacientes
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-5 shadow-2xl shadow-carmesi-oscuro/40 backdrop-blur sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-carmesi text-white shadow-sm ring-1 ring-white/20">
                    <HeartPulse size={22} />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-white">UnicardioHA</p>
                    <p className="text-[11px] text-white/70">
                      Unidad Cardiovascular e Hipertensión Arterial
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-2.5">
                  {VENTAJAS.map((ventaja) => {
                    const Icono = ventaja.icono;
                    return (
                      <div
                        key={ventaja.titulo}
                        className="flex items-start gap-3 rounded-2xl bg-white/[0.06] px-3.5 py-3 ring-1 ring-inset ring-white/10"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white/85">
                          <Icono size={17} />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-white">{ventaja.titulo}</p>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-white/70">
                            {ventaja.detalle}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="unidad" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-2xl">
            <p className="eyebrow">Nuestra unidad</p>
            <h2 className="mt-2 font-marketing text-2xl font-black uppercase tracking-tight text-tinta sm:text-3xl">
              Especialistas en salud cardiovascular
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-tinta/60">
              Un equipo enfocado en la prevención, diagnóstico y seguimiento de enfermedades
              cardiovasculares e hipertensión arterial, con laboratorio clínico propio.
            </p>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {EQUIPO.map((persona) => {
              const Icono = persona.icono;
              return (
                <article key={persona.nombre} className="card p-5">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-xl ring-1 ring-inset ${persona.clase}`}
                  >
                    <Icono size={19} />
                  </span>
                  <h3 className="mt-4 text-sm font-extrabold text-tinta">{persona.nombre}</h3>
                  <p className={`mt-0.5 text-[11px] font-semibold ${persona.colorCargo}`}>
                    {persona.cargo}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-tinta/60">{persona.detalle}</p>
                </article>
              );
            })}

            <article className="card flex flex-col justify-between gap-4 p-5">
              <div>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-cat-imagen-bg text-cat-imagen ring-1 ring-inset ring-cat-imagen/15">
                  <MapPin size={19} />
                </span>
                <h3 className="mt-4 text-sm font-extrabold text-tinta">Contacto y sede</h3>
                <p className="mt-0.5 text-[11px] font-semibold text-cat-imagen">
                  {CONTACTO.direccion}
                </p>
              </div>
              <ul className="space-y-2 text-xs font-semibold text-tinta/70">
                <li>
                  <a
                    href={`tel:${CONTACTO.telefono.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 transition hover:text-carmesi"
                  >
                    <Phone size={13} className="text-tinta/40" />
                    {CONTACTO.telefono}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${CONTACTO.correo}`}
                    className="inline-flex items-center gap-2 transition hover:text-carmesi"
                  >
                    <Mail size={13} className="text-tinta/40" />
                    {CONTACTO.correo}
                  </a>
                </li>
              </ul>
            </article>
          </div>
        </section>

        <section
          id="disponibilidad"
          className="scroll-mt-20 border-y border-linea bg-white/60 py-14 sm:py-16"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="eyebrow">Agenda de laboratorio</p>
              <h2 className="mt-2 font-marketing text-2xl font-black uppercase tracking-tight text-tinta sm:text-3xl">
                Disponibilidad del laboratorio clínico
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-tinta/60">
                Las citas de laboratorio se agendan por día. Consulta en el calendario los días
                con cupo disponible; los días marcados como <strong>Lleno</strong> ya
                alcanzaron su cupo máximo.
              </p>
              <div className="mt-5 rounded-2xl bg-papel p-4 text-xs leading-relaxed text-tinta/70 ring-1 ring-inset ring-linea">
                <p className="font-semibold text-tinta">¿Cómo agendar tu cita?</p>
                <ol className="mt-2 list-inside list-decimal space-y-1 text-tinta/60">
                  <li>Ingresa a tu portal del paciente o regístrate si aún no tienes cuenta.</li>
                  <li>Selecciona un día disponible en el calendario.</li>
                  <li>Confirma tu cita y recibe la confirmación al instante.</li>
                </ol>
              </div>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <Link to={rutaSolicitar} className="btn-primary">
                  <CalendarCheck2 size={16} />
                  Solicitar cita
                </Link>
                {!usuario && (
                  <Link to="/registro" className="btn-secondary">
                    <UserRoundPlus size={16} />
                    Registrarme
                  </Link>
                )}
              </div>
            </div>

            <CalendarioDisponibilidad />
          </div>
        </section>

        <section id="precios" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-2xl">
            <p className="eyebrow">Tarifario</p>
            <h2 className="mt-2 font-marketing text-2xl font-black uppercase tracking-tight text-tinta sm:text-3xl">
              Precios de consultas y estudios
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-tinta/60">
              Consulta los precios referenciales de nuestras consultas, exámenes de laboratorio
              y estudios de imagen. Los valores pueden confirmarse al momento de agendar tu
              cita.
            </p>
          </div>

          <TablaPrecios className="mt-8" />
        </section>

        <section className="relative overflow-hidden bg-gradient-to-br from-carmesi-oscuro via-carmesi-oscuro to-carmesi py-14 text-white sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
          <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[11px] font-semibold text-white/80">UnicardioHA</p>
              <h2 className="mt-2 max-w-xl font-marketing text-2xl font-black uppercase tracking-tight sm:text-3xl">
                {usuario
                  ? 'Tu próxima cita está a un clic.'
                  : 'Agenda tu cita de laboratorio hoy mismo.'}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-white/80">
                {usuario
                  ? 'Entra a tu portal para gestionar tus citas, resultados y documentos.'
                  : 'Crea tu cuenta de paciente o inicia sesión para elegir el día que mejor te convenga.'}
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                to={rutaSolicitar}
                className="btn bg-white px-5 py-3 font-semibold text-carmesi shadow-sm hover:bg-papel"
              >
                <CalendarCheck2 size={17} />
                Solicitar cita
              </Link>
              {!usuario && (
                <Link
                  to="/registro"
                  className="btn border border-white/25 bg-white/5 px-5 py-3 text-white hover:bg-white/10"
                >
                  <UserRoundPlus size={17} />
                  Registrarme
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-linea bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-xs leading-relaxed text-tinta/60">
              Unidad Cardiovascular e Hipertensión Arterial. Consulta cardiológica, laboratorio
              clínico y seguimiento de pacientes.
            </p>
          </div>
          <div className="grid gap-2 text-xs text-tinta/60 sm:grid-cols-2 sm:gap-x-10">
            <p className="font-semibold text-tinta">Dirección médica</p>
            <p>Dr. Enrique Bujanda — Cardiólogo</p>
            <p className="font-semibold text-tinta">Laboratorio clínico</p>
            <p>Lic. Nathalie Bujanda — Bioanalista</p>
            <p className="font-semibold text-tinta">Sede principal</p>
            <p>{CONTACTO.direccion}</p>
            <p className="font-semibold text-tinta">Contacto</p>
            <p>
              {CONTACTO.telefono} · {CONTACTO.correo}
            </p>
          </div>
        </div>
        <div className="border-t border-linea/70 px-4 py-4 text-center text-[10px] text-tinta/50 sm:px-6">
          © {new Date().getFullYear()} UnicardioHA. Todos los derechos reservados.
        </div>
      </footer>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-3 sm:px-4 sm:pb-4">
        <BannerCookies fija={false} />
      </div>
    </div>
  );
}
