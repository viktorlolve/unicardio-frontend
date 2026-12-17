import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  KeyRound,
  Loader2,
  Power,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { configRol } from '../../data/estados.js';
import { fechaMedia } from '../../utils/formato.js';

const FILTROS = [
  { clave: 'todos', etiqueta: 'Todos' },
  { clave: 'medico', etiqueta: 'Médicos' },
  { clave: 'staff', etiqueta: 'Staff' },
  { clave: 'paciente', etiqueta: 'Pacientes' },
];

const FORM_VACIO = {
  nombre: '',
  email: '',
  cedula: '',
  telefono: '',
  especialidad: 'Cardiología',
  cedula_profesional: '',
};

export default function GestionUsuarios() {
  const { usuario, esAdmin } = useAuth();
  const { notificar } = useToast();
  const {
    datos,
    cargando,
    error,
    recargar,
  } = useFetch('/usuarios', { activo: esAdmin });

  const [filtro, setFiltro] = useState('todos');
  const [modalNuevo, setModalNuevo] = useState(null);
  const [formulario, setFormulario] = useState(FORM_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [credenciales, setCredenciales] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [revocando, setRevocando] = useState(null);
  const [procesando, setProcesando] = useState('');

  const usuarios = useMemo(() => datos ?? [], [datos]);
  const filtrados = useMemo(
    () =>
      filtro === 'todos'
        ? usuarios
        : usuarios.filter((item) => item.rol === filtro),
    [usuarios, filtro]
  );

  if (!esAdmin) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="card p-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-papel text-tinta/45 ring-1 ring-inset ring-linea">
            <ShieldCheck size={22} />
          </span>
          <h1 className="mt-4 text-lg font-semibold text-tinta">
            Acceso restringido
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-tinta/60">
            La gestión de usuarios está disponible solo para administradores de la
            plataforma.
          </p>
          <Link to="/medico" className="btn-secondary mt-5">
            Volver al resumen
          </Link>
        </div>
      </div>
    );
  }

  const abrirNuevo = (rol) => {
    setFormulario(FORM_VACIO);
    setErrorFormulario('');
    setModalNuevo(rol);
  };

  const crearUsuario = async (evento) => {
    evento.preventDefault();
    if (!modalNuevo) return;
    setGuardando(true);
    setErrorFormulario('');
    try {
      const body = {
        nombre: formulario.nombre.trim(),
        email: formulario.email.trim(),
        cedula: formulario.cedula.trim() || undefined,
        telefono: formulario.telefono.trim() || undefined,
      };
      if (modalNuevo === 'medico') {
        body.especialidad = formulario.especialidad.trim() || undefined;
        body.cedula_profesional =
          formulario.cedula_profesional.trim() || undefined;
      }
      const respuesta = await api(`/usuarios/${modalNuevo}`, {
        method: 'POST',
        body,
      });
      setModalNuevo(null);
      setCredenciales({ ...respuesta, rol: modalNuevo });
      setCopiado(false);
      notificar('Cuenta creada correctamente.');
      recargar(true);
    } catch (err) {
      const detalles = Array.isArray(err.detalles)
        ? err.detalles
            .map((detalle) => detalle?.mensaje || detalle?.message)
            .filter(Boolean)
            .join(' ')
        : '';
      setErrorFormulario(detalles ? `${err.message} ${detalles}` : err.message);
    } finally {
      setGuardando(false);
    }
  };

  const alternarActivo = async (item) => {
    setProcesando(`${item.id}:activo`);
    try {
      await api(`/usuarios/${item.id}/activo`, {
        method: 'PATCH',
        body: { activo: !item.activo },
      });
      notificar(
        item.activo
          ? 'Cuenta desactivada. La persona no podrá iniciar sesión.'
          : 'Cuenta activada nuevamente.'
      );
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setProcesando('');
    }
  };

  const confirmarRevocar = async () => {
    if (!revocando) return;
    setProcesando(`${revocando.id}:revocar`);
    try {
      const respuesta = await api(`/usuarios/${revocando.id}/revocar-sesion`, {
        method: 'POST',
      });
      notificar(
        respuesta?.mensaje || 'Sesión revocada en todos los dispositivos.'
      );
      setRevocando(null);
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setProcesando('');
    }
  };

  const copiarPassword = async () => {
    if (!credenciales?.password_temporal) return;
    try {
      await navigator.clipboard.writeText(credenciales.password_temporal);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      notificar('No se pudo copiar al portapapeles.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Administración</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
            Gestión de usuarios
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-tinta/60">
            Cree cuentas de médicos y staff, active o desactive accesos y revoque
            sesiones abiertas en todos los dispositivos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => abrirNuevo('medico')}
            className="btn-primary btn-sm"
          >
            <UserPlus size={14} />
            Nuevo médico
          </button>
          <button
            type="button"
            onClick={() => abrirNuevo('staff')}
            className="btn-secondary btn-sm"
          >
            <UserPlus size={14} />
            Nuevo staff
          </button>
        </div>
      </header>

      <div className="flex items-start gap-2 rounded-xl bg-linea/45 px-4 py-3 text-[11px] leading-relaxed text-tinta/60">
        <ShieldCheck size={14} className="mt-0.5 shrink-0" />
        El privilegio de administrador se asigna directamente en la base de datos;
        no puede otorgarse desde este formulario ni desde la API.
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-linea bg-white p-1">
        {FILTROS.map((item) => {
          const activo = filtro === item.clave;
          const conteo =
            item.clave === 'todos'
              ? usuarios.length
              : usuarios.filter((u) => u.rol === item.clave).length;
          return (
            <button
              key={item.clave}
              type="button"
              onClick={() => setFiltro(item.clave)}
              className={`tab flex-1 justify-center px-3 py-2 text-xs sm:text-sm ${
                activo ? 'tab-activo' : ''
              }`}
            >
              {item.etiqueta}
              <span
                className={`dato-clinico rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                  activo ? 'bg-carmesi/10 text-carmesi' : 'bg-linea/50 text-tinta/50'
                }`}
              >
                {conteo}
              </span>
            </button>
          );
        })}
      </div>

      {cargando && !datos && <Cargando filas={5} />}
      {error && !datos && (
        <ErrorEstado error={error} onReintentar={() => recargar()} />
      )}

      {datos && (
        <div className="card overflow-x-auto">
          <table className="tabla min-w-[820px]">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Administrador</th>
                <th>Creado</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((item) => {
                const rol = configRol(item.rol);
                const esPropio = item.id === usuario?.id;
                const ocupadoActivo = procesando === `${item.id}:activo`;
                const ocupadoRevocar = procesando === `${item.id}:revocar`;
                return (
                  <tr key={item.id}>
                    <td>
                      <p className="text-sm font-semibold text-tinta">
                        {item.nombre}
                        {esPropio && (
                          <span className="ml-2 text-[10px] font-medium text-tinta/45">
                            (tú)
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-tinta/55">{item.email}</p>
                      {item.medico?.especialidad && (
                        <p className="mt-0.5 text-[10px] text-tinta/45">
                          {item.medico.especialidad}
                        </p>
                      )}
                    </td>
                    <td>
                      <Badge {...rol} />
                    </td>
                    <td>
                      <Badge
                        etiqueta={item.activo ? 'Activo' : 'Inactivo'}
                        clase={
                          item.activo
                            ? 'bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/20'
                            : 'bg-cat-otro-bg text-cat-otro ring-cat-otro/20'
                        }
                        punto={item.activo ? 'bg-cat-biometria' : 'bg-cat-otro'}
                      />
                    </td>
                    <td>
                      {item.es_admin ? (
                        <Badge
                          etiqueta="Admin"
                          clase="bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/20"
                          punto={null}
                        />
                      ) : (
                        <span className="text-[11px] text-tinta/40">—</span>
                      )}
                    </td>
                    <td className="text-[11px] text-tinta/55">
                      {item.created_at ? fechaMedia(item.created_at) : '—'}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => alternarActivo(item)}
                          disabled={ocupadoActivo || (esPropio && item.activo)}
                          className="btn-secondary btn-sm"
                          title={
                            esPropio && item.activo
                              ? 'No puede desactivar su propia cuenta'
                              : item.activo
                                ? 'Desactivar cuenta'
                                : 'Activar cuenta'
                          }
                        >
                          {ocupadoActivo ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Power size={13} />
                          )}
                          {item.activo ? 'Desactivar' : 'Activar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRevocando(item)}
                          disabled={ocupadoRevocar || esPropio}
                          className="btn-danger btn-sm"
                          title={
                            esPropio
                              ? 'No puede revocar su propia sesión desde aquí'
                              : 'Cerrar sesión en todos los dispositivos'
                          }
                        >
                          <KeyRound size={13} />
                          Revocar sesión
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center">
                    <Users size={22} className="mx-auto text-tinta/25" />
                    <p className="mt-2 text-sm text-tinta/55">
                      No hay usuarios para este filtro.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        abierto={Boolean(modalNuevo)}
        onCerrar={() => {
          if (!guardando) setModalNuevo(null);
        }}
        titulo={modalNuevo === 'medico' ? 'Nuevo médico' : 'Nuevo staff'}
        descripcion="Se generará una contraseña temporal que deberá compartir con la persona."
      >
        <form onSubmit={crearUsuario} className="space-y-4">
          <div>
            <label className="label" htmlFor="usuario-nombre">
              Nombre completo
            </label>
            <input
              id="usuario-nombre"
              className="input"
              value={formulario.nombre}
              onChange={(evento) =>
                setFormulario((actual) => ({ ...actual, nombre: evento.target.value }))
              }
              minLength={3}
              maxLength={120}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="usuario-email">
                Correo electrónico
              </label>
              <input
                id="usuario-email"
                type="email"
                className="input"
                value={formulario.email}
                onChange={(evento) =>
                  setFormulario((actual) => ({ ...actual, email: evento.target.value }))
                }
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="usuario-telefono">
                Teléfono (opcional)
              </label>
              <input
                id="usuario-telefono"
                className="input"
                value={formulario.telefono}
                onChange={(evento) =>
                  setFormulario((actual) => ({
                    ...actual,
                    telefono: evento.target.value,
                  }))
                }
                maxLength={40}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="usuario-cedula">
              Cédula (opcional)
            </label>
            <input
              id="usuario-cedula"
              className="input"
              placeholder="V12345678"
              value={formulario.cedula}
              onChange={(evento) =>
                setFormulario((actual) => ({ ...actual, cedula: evento.target.value }))
              }
              maxLength={30}
            />
          </div>

          {modalNuevo === 'medico' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="usuario-especialidad">
                  Especialidad
                </label>
                <input
                  id="usuario-especialidad"
                  className="input"
                  value={formulario.especialidad}
                  onChange={(evento) =>
                    setFormulario((actual) => ({
                      ...actual,
                      especialidad: evento.target.value,
                    }))
                  }
                  maxLength={120}
                />
              </div>
              <div>
                <label className="label" htmlFor="usuario-cedula-profesional">
                  Cédula profesional
                </label>
                <input
                  id="usuario-cedula-profesional"
                  className="input"
                  value={formulario.cedula_profesional}
                  onChange={(evento) =>
                    setFormulario((actual) => ({
                      ...actual,
                      cedula_profesional: evento.target.value,
                    }))
                  }
                  maxLength={60}
                />
              </div>
            </div>
          )}

          {errorFormulario && (
            <p
              role="alert"
              className="flex items-start gap-1.5 text-xs font-medium text-alerta-clinica"
            >
              <span aria-hidden="true">⚠</span>
              {errorFormulario}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setModalNuevo(null)}
              disabled={guardando}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="btn-primary">
              {guardando ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <UserPlus size={16} />
              )}
              {guardando ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        abierto={Boolean(credenciales)}
        onCerrar={() => setCredenciales(null)}
        titulo="Cuenta creada"
        descripcion={
          credenciales
            ? `Comparta esta contraseña temporal con ${credenciales.usuario?.nombre}.`
            : ''
        }
        pie={
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setCredenciales(null)}
              className="btn-primary"
            >
              Entendido
            </button>
          </div>
        }
      >
        {credenciales && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-papel p-4 ring-1 ring-linea">
              <p className="text-[11px] font-medium text-tinta/50">Correo</p>
              <p className="mt-0.5 text-sm font-semibold text-tinta">
                {credenciales.usuario?.email}
              </p>
              <p className="mt-3 text-[11px] font-medium text-tinta/50">
                Contraseña temporal
              </p>
              <div className="mt-1 flex items-center gap-2">
                <code className="dato-clinico flex-1 rounded-lg border border-linea bg-white px-3 py-2 text-base font-medium text-tinta">
                  {credenciales.password_temporal}
                </code>
                <button
                  type="button"
                  onClick={copiarPassword}
                  className="btn-secondary btn-sm"
                >
                  {copiado ? <Check size={14} /> : <Copy size={14} />}
                  {copiado ? 'Copiada' : 'Copiar'}
                </button>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-tinta/60">
              Por seguridad, esta contraseña no volverá a mostrarse. La persona deberá
              usarla para iniciar sesión; si se pierde, puede revocarle la sesión o
              crear una cuenta nueva.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        abierto={Boolean(revocando)}
        onCerrar={() => {
          if (!procesando) setRevocando(null);
        }}
        titulo="Revocar sesión"
        descripcion={
          revocando
            ? `${revocando.nombre} · ${revocando.email}`
            : ''
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-tinta/65">
            La persona quedará fuera de la plataforma en todos sus dispositivos de
            inmediato y deberá iniciar sesión nuevamente.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setRevocando(null)}
              disabled={Boolean(procesando)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmarRevocar}
              disabled={Boolean(procesando)}
              className="btn-danger"
            >
              {procesando ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <KeyRound size={16} />
              )}
              {procesando ? 'Revocando…' : 'Sí, revocar sesión'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
