import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  ClipboardPlus,
  Copy,
  Loader2,
  Lock,
  Search,
  Share2,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { hoyISO } from '../../utils/formato.js';

const FORMULARIO_INICIAL = {
  nombre: '',
  email: '',
  cedula: '',
  telefono_contacto: '',
  fecha_nacimiento: '',
  medico_tratante_id: '',
  compartir_con_otros_medicos: false,
};

const PREREGISTRO_INICIAL = {
  nombre: '',
  cedula: '',
  telefono: '',
  email: '',
};

export default function Pacientes() {
  const { usuario, esMedico } = useAuth();
  const { notificar } = useToast();
  const { datos, cargando, error, recargar } = useFetch('/pacientes');
  const { datos: medicos } = useFetch('/medicos');

  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [creando, setCreando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [creado, setCreado] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [modalPreAbierto, setModalPreAbierto] = useState(false);
  const [formPre, setFormPre] = useState(PREREGISTRO_INICIAL);
  const [creandoPre, setCreandoPre] = useState(false);
  const [errorPre, setErrorPre] = useState('');
  const [preCreado, setPreCreado] = useState(null);
  const [enlaceCopiado, setEnlaceCopiado] = useState(false);

  const pacientes = datos ?? [];
  const listaMedicos = medicos ?? [];

  useEffect(() => {
    if (!modalAbierto || formulario.medico_tratante_id) return;
    const porDefecto = esMedico ? usuario?.medico?.id : listaMedicos[0]?.id;
    if (porDefecto) {
      setFormulario((previo) => ({ ...previo, medico_tratante_id: porDefecto }));
    }
  }, [modalAbierto, formulario.medico_tratante_id, esMedico, usuario, listaMedicos]);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return pacientes
      .filter((paciente) => {
        if (!texto) return true;
        return (
          paciente.nombre.toLowerCase().includes(texto) ||
          (paciente.email || '').toLowerCase().includes(texto) ||
          (paciente.cedula || '').toLowerCase().includes(texto) ||
          (paciente.telefono_contacto || '').includes(texto)
        );
      })
      .filter((paciente) => {
        if (filtro === 'compartido') return paciente.compartir_con_otros_medicos;
        if (filtro === 'privado') return !paciente.compartir_con_otros_medicos;
        return true;
      });
  }, [pacientes, busqueda, filtro]);

  const compartidos = pacientes.filter((paciente) => paciente.compartir_con_otros_medicos).length;
  const conTratamiento = pacientes.filter((paciente) => paciente.tratamiento_activo).length;

  const abrirModal = () => {
    setFormulario({
      ...FORMULARIO_INICIAL,
      medico_tratante_id: esMedico ? usuario?.medico?.id ?? '' : listaMedicos[0]?.id ?? '',
    });
    setErrorFormulario('');
    setCreado(null);
    setCopiado(false);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (creando) return;
    setModalAbierto(false);
    setFormulario(FORMULARIO_INICIAL);
    setCreado(null);
    setErrorFormulario('');
    setCopiado(false);
    recargar(true);
  };

  const cambiarCampo = (campo, valor) => {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
    if (errorFormulario) setErrorFormulario('');
  };

  const crearPaciente = async (evento) => {
    evento.preventDefault();
    if (!formulario.nombre.trim() || !formulario.email.trim()) {
      setErrorFormulario('El nombre y el correo son obligatorios.');
      return;
    }

    setCreando(true);
    setErrorFormulario('');
    try {
      const respuesta = await api('/pacientes', {
        method: 'POST',
        body: {
          ...formulario,
          cedula: formulario.cedula.trim() || undefined,
          medico_tratante_id: formulario.medico_tratante_id || undefined,
          fecha_nacimiento: formulario.fecha_nacimiento || undefined,
          telefono_contacto: formulario.telefono_contacto || undefined,
        },
      });
      setCreado(respuesta);
      notificar('Paciente creado correctamente.');
      recargar(true);
    } catch (err) {
      setErrorFormulario(err.message);
    } finally {
      setCreando(false);
    }
  };

  const copiarCredenciales = async () => {
    if (!creado?.credenciales) return;
    const texto = `Correo: ${creado.credenciales.email}\nContraseña: ${creado.credenciales.password_temporal}`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      notificar('Credenciales copiadas al portapapeles.', 'info');
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      notificar('No se pudo copiar. Seleccione el texto manualmente.', 'error');
    }
  };

  const abrirModalPre = () => {
    setFormPre(PREREGISTRO_INICIAL);
    setErrorPre('');
    setPreCreado(null);
    setEnlaceCopiado(false);
    setModalPreAbierto(true);
  };

  const cerrarModalPre = () => {
    if (creandoPre) return;
    setModalPreAbierto(false);
    setFormPre(PREREGISTRO_INICIAL);
    setErrorPre('');
    setPreCreado(null);
    recargar(true);
  };

  const cambiarCampoPre = (campo, valor) => {
    setFormPre((previo) => ({ ...previo, [campo]: valor }));
    if (errorPre) setErrorPre('');
  };

  const crearPreRegistro = async (evento) => {
    evento.preventDefault();
    if (formPre.nombre.trim().length < 3) {
      setErrorPre('Ingrese el nombre completo del paciente.');
      return;
    }
    if (!formPre.cedula.trim()) {
      setErrorPre('Ingrese la cédula del paciente.');
      return;
    }

    setCreandoPre(true);
    setErrorPre('');
    try {
      const body = {
        nombre: formPre.nombre.trim(),
        cedula: formPre.cedula.trim(),
        telefono: formPre.telefono.trim(),
      };
      if (formPre.email.trim()) body.email = formPre.email.trim();
      const respuesta = await api('/pacientes/pre-registro', {
        method: 'POST',
        body,
      });
      setPreCreado(respuesta);
      notificar('Ficha pre-registrada correctamente.');
      recargar(true);
    } catch (err) {
      setErrorPre(err.message);
    } finally {
      setCreandoPre(false);
    }
  };

  const copiarEnlaceActivacion = async () => {
    const enlace = `${window.location.origin}/activar-cuenta`;
    try {
      await navigator.clipboard.writeText(enlace);
      setEnlaceCopiado(true);
      notificar('Enlace de activación copiado.', 'info');
      setTimeout(() => setEnlaceCopiado(false), 2500);
    } catch {
      notificar('No se pudo copiar el enlace.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Cartera clínica</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
            Pacientes de la unidad
          </h1>
          <p className="mt-1 text-sm text-tinta/60">
            {pacientes.length} expediente(s) · {compartidos} con historial compartido ·{' '}
            {conTratamiento} en tratamiento activo
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button type="button" onClick={abrirModalPre} className="btn-secondary">
            <ClipboardPlus size={16} />
            Pre-registrar paciente
          </button>
          <button type="button" onClick={abrirModal} className="btn-primary">
            <UserPlus size={16} />
            Nuevo paciente
          </button>
        </div>
      </header>

      <div className="card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/40"
            />
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar por nombre, cédula, correo o teléfono…"
              className="input pl-10"
              aria-label="Buscar pacientes"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-linea/45 p-1">
            {[
              { clave: 'todos', etiqueta: 'Todos', icono: Users },
              { clave: 'compartido', etiqueta: 'Compartido', icono: Share2 },
              { clave: 'privado', etiqueta: 'Privado', icono: Lock },
            ].map((opcion) => {
              const Icono = opcion.icono;
              const activo = filtro === opcion.clave;
              return (
                <button
                  key={opcion.clave}
                  type="button"
                  onClick={() => setFiltro(opcion.clave)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    activo
                      ? 'bg-white text-carmesi shadow-sm ring-1 ring-linea'
                      : 'text-tinta/60 hover:text-tinta'
                  }`}
                >
                  <Icono size={14} />
                  {opcion.etiqueta}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {cargando && !datos && <Cargando filas={5} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && (
        <section className="card overflow-hidden">
          <div className="hidden overflow-x-auto md:block">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th className="text-right">Edad</th>
                  <th>Contacto</th>
                  <th>Médico tratante</th>
                  <th>Tratamiento</th>
                  <th>Historial</th>
                  <th aria-label="Abrir" />
                </tr>
              </thead>
              <tbody>
                {filtrados.map((paciente) => (
                  <tr key={paciente.id}>
                    <td>
                      <Link
                        to={`/medico/pacientes/${paciente.id}`}
                        className="flex items-center gap-2.5"
                      >
                        <Avatar nombre={paciente.nombre} tamano="sm" />
                        <span className="min-w-0">
                          <span className="block max-w-[220px] truncate text-sm font-semibold text-tinta">
                            {paciente.nombre}
                          </span>
                          <span className="block max-w-[220px] truncate text-[11px] text-tinta/50">
                            {paciente.email}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="dato-clinico text-right text-sm font-medium text-tinta/65">
                      {paciente.edad ?? '—'}
                    </td>
                    <td className="text-sm text-tinta/60">
                      {paciente.telefono_contacto || '—'}
                    </td>
                    <td className="text-sm text-tinta/60">
                      {paciente.medico_tratante?.nombre ?? '—'}
                    </td>
                    <td>
                      {paciente.tratamiento_activo ? (
                        <span className="inline-flex max-w-[190px] items-center gap-1.5 rounded-lg bg-cat-imagen-bg px-2 py-1 text-[11px] font-medium text-cat-imagen">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cat-imagen" />
                          <span className="truncate">
                            {paciente.tratamiento_activo.nombre_tratamiento}
                          </span>
                        </span>
                      ) : (
                        <span className="text-xs text-tinta/50">Sin tratamiento activo</span>
                      )}
                    </td>
                    <td>
                      {paciente.compartir_con_otros_medicos ? (
                        <Badge
                          etiqueta="Compartido"
                          clase="bg-carmesi/5 text-carmesi ring-carmesi/20"
                          punto="bg-carmesi"
                        />
                      ) : (
                        <Badge
                          etiqueta="Privado"
                          clase="bg-linea/50 text-tinta/70 ring-linea"
                          punto="bg-linea/50"
                        />
                      )}
                    </td>
                    <td className="text-right">
                      <Link
                        to={`/medico/pacientes/${paciente.id}`}
                        className="btn-icon h-8 w-8"
                        aria-label={`Abrir expediente de ${paciente.nombre}`}
                      >
                        <ChevronRight size={16} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-linea/60 md:hidden">
            {filtrados.map((paciente) => (
              <Link
                key={paciente.id}
                to={`/medico/pacientes/${paciente.id}`}
                className="flex items-start gap-3 px-4 py-4 transition hover:bg-papel"
              >
                <Avatar nombre={paciente.nombre} tamano="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-tinta">{paciente.nombre}</p>
                    <ChevronRight size={16} className="mt-0.5 shrink-0 text-tinta/25" />
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-tinta/50">{paciente.email}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="dato-clinico rounded-md bg-linea/45 px-1.5 py-0.5 text-[10px] font-medium text-tinta/60">
                      {paciente.edad ? `${paciente.edad} años` : 'Edad no registrada'}
                    </span>
                    {paciente.compartir_con_otros_medicos ? (
                      <span className="rounded-md bg-carmesi/5 px-1.5 py-0.5 text-[10px] font-medium text-carmesi">
                        Historial compartido
                      </span>
                    ) : (
                      <span className="rounded-md bg-linea/50 px-1.5 py-0.5 text-[10px] font-medium text-tinta/60">
                        Historial privado
                      </span>
                    )}
                    {paciente.tratamiento_activo && (
                      <span className="rounded-md bg-cat-imagen-bg px-1.5 py-0.5 text-[10px] font-medium text-cat-imagen">
                        En tratamiento
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {filtrados.length === 0 && (
            <EmptyState
              icono={Search}
              titulo={busqueda ? 'Sin coincidencias' : 'No hay pacientes en este filtro'}
              descripcion={
                busqueda
                  ? 'Pruebe con otro nombre, correo o número de teléfono.'
                  : 'Cambie el filtro o cree un nuevo expediente.'
              }
              accion={
                !busqueda ? (
                  <button type="button" onClick={abrirModal} className="btn-secondary btn-sm">
                    <UserPlus size={14} />
                    Nuevo paciente
                  </button>
                ) : null
              }
              compacto
            />
          )}
        </section>
      )}

      <Modal
        abierto={modalAbierto}
        onCerrar={cerrarModal}
        titulo={creado ? 'Paciente creado' : 'Nuevo paciente'}
        descripcion={
          creado
            ? 'El expediente ya está disponible en la cartera de la unidad.'
            : 'Complete los datos básicos. Se generará una contraseña temporal de acceso al portal.'
        }
      >
        {creado ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-papel px-4 py-3 ring-1 ring-linea">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-cat-consulta-bg text-cat-consulta ring-1 ring-inset ring-cat-consulta/15">
                <Check size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold text-tinta">{creado.paciente?.nombre}</p>
                <p className="mt-0.5 text-xs text-tinta/55">Expediente creado correctamente</p>
              </div>
            </div>

            <div className="rounded-2xl border border-linea bg-papel p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-tinta/60">
                <ShieldCheck size={13} />
                Credenciales de acceso
              </p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-tinta/50">Correo</span>
                  <span className="truncate font-semibold text-tinta">
                    {creado.credenciales?.email}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-tinta/50">Contraseña temporal</span>
                  <span className="dato-clinico rounded-lg bg-white px-2.5 py-1 text-sm font-medium text-tinta ring-1 ring-linea">
                    {creado.credenciales?.password_temporal || 'Definida por el usuario'}
                  </span>
                </div>
              </div>
              {creado.credenciales?.password_temporal && (
                <button
                  type="button"
                  onClick={copiarCredenciales}
                  className="btn-secondary btn-sm mt-4 w-full"
                >
                  {copiado ? <Check size={14} /> : <Copy size={14} />}
                  {copiado ? 'Copiado' : 'Copiar credenciales'}
                </button>
              )}
            </div>

            <p className="text-xs leading-relaxed text-tinta/60">
              Guarde la contraseña temporal: no se volverá a mostrar. El paciente podrá
              cambiarla al conectar el módulo de perfil en la Fase 1.
            </p>

            <div className="flex justify-end">
              <button type="button" onClick={cerrarModal} className="btn-primary">
                Entendido
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={crearPaciente} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="nuevo-nombre">
                  Nombre completo
                </label>
                <input
                  id="nuevo-nombre"
                  className="input"
                  value={formulario.nombre}
                  onChange={(evento) => cambiarCampo('nombre', evento.target.value)}
                  placeholder="Nombre y apellido"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="nuevo-email">
                  Correo electrónico
                </label>
                <input
                  id="nuevo-email"
                  type="email"
                  className="input"
                  value={formulario.email}
                  onChange={(evento) => cambiarCampo('email', evento.target.value)}
                  placeholder="paciente@correo.com"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="nuevo-cedula">
                  Cédula
                </label>
                <input
                  id="nuevo-cedula"
                  className="input"
                  value={formulario.cedula}
                  onChange={(evento) => cambiarCampo('cedula', evento.target.value)}
                  placeholder="V12345678"
                />
                <p className="mt-1 text-[11px] text-tinta/50">
                  El paciente podrá iniciar sesión con esta cédula.
                </p>
              </div>
              <div>
                <label className="label" htmlFor="nuevo-telefono">
                  Teléfono
                </label>
                <input
                  id="nuevo-telefono"
                  type="tel"
                  className="input"
                  value={formulario.telefono_contacto}
                  onChange={(evento) => cambiarCampo('telefono_contacto', evento.target.value)}
                  placeholder="+58 414-000-0000"
                />
              </div>
              <div>
                <label className="label" htmlFor="nuevo-nacimiento">
                  Fecha de nacimiento
                </label>
                <input
                  id="nuevo-nacimiento"
                  type="date"
                  max={hoyISO()}
                  className="input"
                  value={formulario.fecha_nacimiento}
                  onChange={(evento) => cambiarCampo('fecha_nacimiento', evento.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="nuevo-tratante">
                  Médico tratante (opcional)
                </label>
                <select
                  id="nuevo-tratante"
                  className="input"
                  value={formulario.medico_tratante_id}
                  onChange={(evento) => cambiarCampo('medico_tratante_id', evento.target.value)}
                  disabled={esMedico}
                >
                  <option value="">Sin asignar (se define en la consulta)</option>
                  {listaMedicos.map((medico) => (
                    <option key={medico.id} value={medico.id}>
                      {medico.nombre} — {medico.especialidad}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-linea bg-papel px-4 py-3">
              <input
                type="checkbox"
                checked={formulario.compartir_con_otros_medicos}
                onChange={(evento) =>
                  cambiarCampo('compartir_con_otros_medicos', evento.target.checked)
                }
                className="mt-0.5 h-4 w-4 rounded border-linea text-carmesi focus:ring-carmesi/20"
              />
              <span>
                <span className="block text-sm font-bold text-tinta">
                  Compartir historial con otros médicos
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-tinta/60">
                  Si está desactivado, solo el médico tratante podrá ver el expediente
                  completo.
                </span>
              </span>
            </label>

            {errorFormulario && (
              <p
                role="alert"
                className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica"
              >
                <span aria-hidden="true">⚠</span>
                {errorFormulario}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cerrarModal}
                disabled={creando}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button type="submit" disabled={creando} className="btn-primary">
                {creando ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
                {creando ? 'Creando…' : 'Crear paciente'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        abierto={modalPreAbierto}
        onCerrar={cerrarModalPre}
        titulo={preCreado ? 'Ficha pre-registrada' : 'Pre-registrar paciente'}
        descripcion={
          preCreado
            ? 'El paciente ya puede activar su cuenta cuando lo desee.'
            : 'Cree la ficha clínica sin contraseña. El paciente definirá su propia contraseña al activar su cuenta.'
        }
      >
        {preCreado ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-papel px-4 py-3 ring-1 ring-linea">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-cat-consulta-bg text-cat-consulta ring-1 ring-inset ring-cat-consulta/15">
                <Check size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold text-tinta">
                  {preCreado.paciente?.nombre || formPre.nombre}
                </p>
                <p className="mt-0.5 text-xs text-tinta/55">
                  Cédula {preCreado.usuario?.cedula || formPre.cedula} · Cuenta pendiente
                  de activación
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-linea bg-papel p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-tinta/60">
                <ShieldCheck size={13} />
                ¿Cómo accede el paciente?
              </p>
              <p className="mt-2 text-xs leading-relaxed text-tinta/65">
                Indíquele que entre a la página de activación con su cédula y cree su
                contraseña. El personal de la unidad nunca define la contraseña del
                paciente.
              </p>
              <button
                type="button"
                onClick={copiarEnlaceActivacion}
                className="btn-secondary btn-sm mt-3 w-full"
              >
                {enlaceCopiado ? <Check size={14} /> : <Copy size={14} />}
                {enlaceCopiado ? 'Enlace copiado' : 'Copiar enlace de activación'}
              </button>
            </div>

            <p className="text-xs leading-relaxed text-tinta/60">
              {preCreado.mensaje ||
                'El paciente debe activar su cuenta para acceder al portal.'}
            </p>

            <div className="flex justify-end">
              <button type="button" onClick={cerrarModalPre} className="btn-primary">
                Entendido
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={crearPreRegistro} className="space-y-4">
            <div>
              <label className="label" htmlFor="pre-nombre">
                Nombre completo
              </label>
              <input
                id="pre-nombre"
                className="input"
                value={formPre.nombre}
                onChange={(evento) => cambiarCampoPre('nombre', evento.target.value)}
                placeholder="Nombre y apellido"
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="pre-cedula">
                  Cédula
                </label>
                <input
                  id="pre-cedula"
                  className="input"
                  value={formPre.cedula}
                  onChange={(evento) => cambiarCampoPre('cedula', evento.target.value)}
                  placeholder="V12345678"
                  autoComplete="off"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="pre-telefono">
                  Teléfono
                </label>
                <input
                  id="pre-telefono"
                  type="tel"
                  className="input"
                  value={formPre.telefono}
                  onChange={(evento) => cambiarCampoPre('telefono', evento.target.value)}
                  placeholder="+58 414-000-0000"
                  autoComplete="off"
                />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="pre-email">
                Correo electrónico{' '}
                <span className="font-normal text-tinta/45">(opcional)</span>
              </label>
              <input
                id="pre-email"
                type="email"
                className="input"
                value={formPre.email}
                onChange={(evento) => cambiarCampoPre('email', evento.target.value)}
                placeholder="paciente@correo.com"
                autoComplete="off"
              />
              <p className="mt-1 text-[11px] text-tinta/50">
                Si lo deja vacío, el paciente podrá agregarlo al activar su cuenta.
              </p>
            </div>

            <div className="rounded-xl bg-papel px-4 py-3 text-[11px] leading-relaxed text-tinta/60 ring-1 ring-inset ring-linea">
              No se crea contraseña. La cuenta nace desactivada y el paciente la activa
              después con su cédula.
            </div>

            {errorPre && (
              <p
                role="alert"
                className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica"
              >
                <span aria-hidden="true">⚠</span>
                {errorPre}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cerrarModalPre}
                disabled={creandoPre}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button type="submit" disabled={creandoPre} className="btn-primary">
                {creandoPre ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ClipboardPlus size={16} />
                )}
                {creandoPre ? 'Pre-registrando…' : 'Pre-registrar paciente'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
