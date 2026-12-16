import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronRight,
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

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Cartera clínica</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
            Pacientes de la unidad
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {pacientes.length} expediente(s) · {compartidos} con historial compartido ·{' '}
            {conTratamiento} en tratamiento activo
          </p>
        </div>
        <button type="button" onClick={abrirModal} className="btn-primary self-start sm:self-auto">
          <UserPlus size={16} />
          Nuevo paciente
        </button>
      </header>

      <div className="card p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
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

          <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-cream-100 p-1">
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
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition ${
                    activo
                      ? 'bg-white text-brand-800 shadow-sm ring-1 ring-slate-200'
                      : 'text-ink-500 hover:text-ink-900'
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
                  <th>Edad</th>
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
                          <span className="block max-w-[220px] truncate text-sm font-bold text-ink-900">
                            {paciente.nombre}
                          </span>
                          <span className="block max-w-[220px] truncate text-[11px] text-ink-400">
                            {paciente.email}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="text-sm font-semibold text-ink-500">
                      {paciente.edad ?? '—'}
                    </td>
                    <td className="text-sm text-ink-500">
                      {paciente.telefono_contacto || '—'}
                    </td>
                    <td className="text-sm text-ink-500">
                      {paciente.medico_tratante?.nombre ?? '—'}
                    </td>
                    <td>
                      {paciente.tratamiento_activo ? (
                        <span className="inline-flex max-w-[190px] items-center gap-1.5 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                          <span className="truncate">
                            {paciente.tratamiento_activo.nombre_tratamiento}
                          </span>
                        </span>
                      ) : (
                        <span className="text-xs text-ink-400">Sin tratamiento activo</span>
                      )}
                    </td>
                    <td>
                      {paciente.compartir_con_otros_medicos ? (
                        <Badge
                          etiqueta="Compartido"
                          clase="bg-brand-50 text-brand-700 ring-brand-200"
                          punto="bg-brand-500"
                        />
                      ) : (
                        <Badge
                          etiqueta="Privado"
                          clase="bg-slate-100 text-slate-600 ring-slate-200"
                          punto="bg-slate-400"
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

          <div className="divide-y divide-slate-50 md:hidden">
            {filtrados.map((paciente) => (
              <Link
                key={paciente.id}
                to={`/medico/pacientes/${paciente.id}`}
                className="flex items-start gap-3 px-4 py-4 transition hover:bg-cream-50"
              >
                <Avatar nombre={paciente.nombre} tamano="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-bold text-ink-900">{paciente.nombre}</p>
                    <ChevronRight size={16} className="mt-0.5 shrink-0 text-slate-300" />
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-ink-400">{paciente.email}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-cream-100 px-1.5 py-0.5 text-[10px] font-bold text-ink-500">
                      {paciente.edad ? `${paciente.edad} años` : 'Edad no registrada'}
                    </span>
                    {paciente.compartir_con_otros_medicos ? (
                      <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                        Historial compartido
                      </span>
                    ) : (
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                        Historial privado
                      </span>
                    )}
                    {paciente.tratamiento_activo && (
                      <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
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
            <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-100">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-500 text-white">
                <Check size={20} />
              </span>
              <div>
                <p className="text-sm font-extrabold text-emerald-900">
                  {creado.paciente?.nombre}
                </p>
                <p className="text-xs text-emerald-700">Expediente creado correctamente</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-cream-50 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-500">
                <ShieldCheck size={13} />
                Credenciales de acceso
              </p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-400">Correo</span>
                  <span className="truncate font-bold text-ink-900">
                    {creado.credenciales?.email}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-400">Contraseña temporal</span>
                  <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm font-bold text-ink-900 ring-1 ring-slate-200">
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

            <p className="text-xs leading-relaxed text-ink-500">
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
                <p className="mt-1 text-[11px] text-ink-400">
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

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-cream-50 px-4 py-3">
              <input
                type="checkbox"
                checked={formulario.compartir_con_otros_medicos}
                onChange={(evento) =>
                  cambiarCampo('compartir_con_otros_medicos', evento.target.checked)
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
              />
              <span>
                <span className="block text-sm font-bold text-ink-900">
                  Compartir historial con otros médicos
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-ink-500">
                  Si está desactivado, solo el médico tratante podrá ver el expediente
                  completo.
                </span>
              </span>
            </label>

            {errorFormulario && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
              >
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
    </div>
  );
}
