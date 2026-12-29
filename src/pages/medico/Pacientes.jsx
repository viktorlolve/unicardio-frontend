import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDownUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Copy,
  FilterX,
  HeartPulse,
  Info,
  KeyRound,
  LayoutGrid,
  Link2,
  List,
  Loader2,
  Lock,
  Phone,
  Pill,
  Search,
  SearchX,
  Share2,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import { ErrorEstado } from '../../components/Cargando.jsx';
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

const POR_PAGINA = 8;

const FILTROS = [
  { clave: 'todos', etiqueta: 'Todos', icono: Users },
  { clave: 'tratamiento', etiqueta: 'En tratamiento', icono: HeartPulse },
  { clave: 'compartido', etiqueta: 'Compartidos', icono: Share2 },
  { clave: 'privado', etiqueta: 'Privados', icono: Lock },
];

const OPCIONES_ORDEN = [
  { valor: 'nombre-asc', etiqueta: 'Nombre (A–Z)' },
  { valor: 'nombre-desc', etiqueta: 'Nombre (Z–A)' },
  { valor: 'edad-asc', etiqueta: 'Menor edad primero' },
  { valor: 'edad-desc', etiqueta: 'Mayor edad primero' },
  { valor: 'tratamiento', etiqueta: 'En tratamiento primero' },
];

const ESTILOS_TARJETA = {
  oscuro: {
    base: 'border-tinta bg-tinta text-white hover:shadow-[0_26px_52px_-32px_rgba(33,26,27,0.85)]',
    icono: 'bg-white/10 text-white ring-white/15',
    etiqueta: 'text-white/55',
    valor: 'text-white',
    detalle: 'text-white/50',
    pista: 'bg-white/10',
    barra: 'bg-white/80',
    activo: 'ring-carmesi/70',
  },
  imagen: {
    base: 'border-linea bg-white hover:border-cat-imagen/25 hover:shadow-[0_26px_52px_-36px_rgba(37,99,168,0.45)]',
    icono: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/15',
    etiqueta: 'text-tinta/50',
    valor: 'text-tinta',
    detalle: 'text-tinta/45',
    pista: 'bg-cat-imagen-bg',
    barra: 'bg-cat-imagen',
    activo: 'border-cat-imagen/30 ring-cat-imagen/30',
  },
  biometria: {
    base: 'border-linea bg-white hover:border-cat-biometria/25 hover:shadow-[0_26px_52px_-36px_rgba(63,125,92,0.45)]',
    icono: 'bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/15',
    etiqueta: 'text-tinta/50',
    valor: 'text-tinta',
    detalle: 'text-tinta/45',
    pista: 'bg-cat-biometria-bg',
    barra: 'bg-cat-biometria',
    activo: 'border-cat-biometria/30 ring-cat-biometria/30',
  },
  otro: {
    base: 'border-linea bg-white hover:border-carmesi/20 hover:shadow-[0_26px_52px_-36px_rgba(127,14,29,0.4)]',
    icono: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/15',
    etiqueta: 'text-tinta/50',
    valor: 'text-tinta',
    detalle: 'text-tinta/45',
    pista: 'bg-cat-consulta-bg',
    barra: 'bg-cat-consulta',
    activo: 'border-carmesi/30 ring-carmesi/30',
  },
};

const normalizarTexto = (valor = '') =>
  String(valor)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const textoEdad = (edad) => {
  if (edad === null || edad === undefined) return 'Edad no registrada';
  return `${edad} ${edad === 1 ? 'año' : 'años'}`;
};

function PildoraVisibilidad({ compartido }) {
  const Icono = compartido ? Share2 : Lock;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
        compartido
          ? 'bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/20'
          : 'bg-tinta/[0.035] text-tinta/55 ring-linea'
      }`}
    >
      <Icono size={12} strokeWidth={2} />
      {compartido ? 'Compartido' : 'Privado'}
    </span>
  );
}

function PildoraTratamiento({ tratamiento, className = '' }) {
  if (!tratamiento) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-linea px-2.5 py-1 text-[11px] font-medium text-tinta/40">
        <Pill size={11} />
        Sin tratamiento
      </span>
    );
  }

  return (
    <span
      className={`inline-flex min-w-0 shrink-0 items-center gap-1.5 rounded-full bg-cat-imagen-bg px-2.5 py-1 text-[11px] font-semibold text-cat-imagen ring-1 ring-inset ring-cat-imagen/15 ${className}`}
      title={tratamiento.nombre_tratamiento}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cat-imagen" />
      <span className="truncate">{tratamiento.nombre_tratamiento}</span>
    </span>
  );
}

function TarjetaPaciente({ paciente }) {
  const medico = paciente.medico_tratante;

  return (
    <Link
      to={`/medico/pacientes/${paciente.id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-linea bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-carmesi/25 hover:shadow-[0_20px_40px_-28px_rgba(127,14,29,0.45)] focus:outline-none focus-visible:ring-4 focus-visible:ring-carmesi/15"
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-carmesi via-carmesi/50 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

      <div className="flex items-start gap-3">
        <span className="relative shrink-0">
          <Avatar nombre={paciente.nombre} tamano="md" />
          {paciente.tratamiento_activo && (
            <span
              className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full border-2 border-white bg-cat-imagen"
              title="En tratamiento activo"
            >
              <HeartPulse size={8} className="text-white" strokeWidth={2.6} />
            </span>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-tinta transition-colors group-hover:text-carmesi">
            {paciente.nombre}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-tinta/50">
            {paciente.email || 'Sin correo registrado'}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="dato-clinico rounded-md bg-papel px-2 py-0.5 text-[10px] font-medium text-tinta/60 ring-1 ring-inset ring-linea/70">
              {textoEdad(paciente.edad)}
            </span>
            {paciente.cedula && (
              <span className="dato-clinico max-w-[110px] truncate rounded-md bg-papel px-2 py-0.5 text-[10px] font-medium text-tinta/55 ring-1 ring-inset ring-linea/70">
                {paciente.cedula}
              </span>
            )}
          </div>
        </div>

        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-papel text-tinta/35 transition duration-200 group-hover:bg-carmesi group-hover:text-white">
          <ArrowUpRight size={15} />
        </span>
      </div>

      <div className="mt-4 space-y-2 rounded-xl bg-papel/70 p-3 ring-1 ring-inset ring-linea/60">
        <div className="flex items-center gap-2 text-[11px]">
          <Phone size={12} className="shrink-0 text-tinta/35" />
          {paciente.telefono_contacto ? (
            <span className="dato-clinico truncate text-tinta/65">
              {paciente.telefono_contacto}
            </span>
          ) : (
            <span className="text-tinta/40">Sin teléfono registrado</span>
          )}
        </div>
        <div className="flex items-start gap-2 text-[11px]">
          <Stethoscope size={12} className="mt-0.5 shrink-0 text-tinta/35" />
          <span className="min-w-0 flex-1 leading-snug">
            {medico?.nombre ? (
              <>
                <span className="block truncate font-medium text-tinta/70">{medico.nombre}</span>
                {medico.especialidad && (
                  <span className="block truncate text-[10px] text-tinta/40">
                    {medico.especialidad}
                  </span>
                )}
              </>
            ) : (
              <span className="text-tinta/40">Sin médico tratante asignado</span>
            )}
          </span>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
        <PildoraVisibilidad compartido={paciente.compartir_con_otros_medicos} />
        <PildoraTratamiento tratamiento={paciente.tratamiento_activo} className="max-w-full" />
      </div>
    </Link>
  );
}

function FilaPaciente({ paciente }) {
  const medico = paciente.medico_tratante;
  const ruta = `/medico/pacientes/${paciente.id}`;

  return (
    <tr className="group border-b border-linea/60 transition-colors last:border-0 hover:bg-papel/70">
      <td className="px-5 py-4 align-middle">
        <Link to={ruta} className="flex items-center gap-3">
          <Avatar nombre={paciente.nombre} tamano="md" />
          <span className="min-w-0">
            <span className="block max-w-[230px] truncate text-sm font-semibold text-tinta transition-colors group-hover:text-carmesi">
              {paciente.nombre}
            </span>
            <span className="mt-0.5 flex max-w-[230px] items-center gap-1.5 text-[11px] text-tinta/50">
              {paciente.cedula && (
                <span className="dato-clinico shrink-0 text-tinta/45">{paciente.cedula}</span>
              )}
              {paciente.cedula && paciente.email && <span className="text-tinta/25">·</span>}
              <span className="truncate">{paciente.email || 'Sin correo'}</span>
            </span>
          </span>
        </Link>
      </td>

      <td className="px-5 py-4 text-right align-middle">
        {paciente.edad !== null && paciente.edad !== undefined ? (
          <span className="dato-clinico text-[13px] font-medium text-tinta/70">
            {paciente.edad}
            <span className="ml-1 font-sans text-[10px] font-normal text-tinta/40">
              {paciente.edad === 1 ? 'año' : 'años'}
            </span>
          </span>
        ) : (
          <span className="text-tinta/30">—</span>
        )}
      </td>

      <td className="px-5 py-4 align-middle">
        {paciente.telefono_contacto ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-tinta/65">
            <Phone size={12} className="text-tinta/35" />
            <span className="dato-clinico">{paciente.telefono_contacto}</span>
          </span>
        ) : (
          <span className="text-xs text-tinta/30">—</span>
        )}
      </td>

      <td className="px-5 py-4 align-middle">
        {medico?.nombre ? (
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-cat-consulta-bg text-cat-consulta ring-1 ring-inset ring-cat-consulta/10">
              <Stethoscope size={13} />
            </span>
            <div className="min-w-0">
              <p className="max-w-[170px] truncate text-xs font-semibold text-tinta/75">
                {medico.nombre}
              </p>
              {medico.especialidad && (
                <p className="max-w-[170px] truncate text-[10px] text-tinta/45">
                  {medico.especialidad}
                </p>
              )}
            </div>
          </div>
        ) : (
          <span className="inline-flex items-center rounded-lg border border-dashed border-linea px-2 py-1 text-[11px] text-tinta/40">
            Sin asignar
          </span>
        )}
      </td>

      <td className="px-5 py-4 align-middle">
        <PildoraTratamiento tratamiento={paciente.tratamiento_activo} className="max-w-[190px]" />
      </td>

      <td className="px-5 py-4 align-middle">
        <PildoraVisibilidad compartido={paciente.compartir_con_otros_medicos} />
      </td>

      <td className="px-5 py-4 text-right align-middle">
        <Link
          to={ruta}
          aria-label={`Abrir expediente de ${paciente.nombre}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-tinta/30 transition group-hover:border-linea group-hover:bg-white group-hover:text-carmesi group-hover:shadow-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-carmesi/15"
        >
          <ArrowUpRight size={16} />
        </Link>
      </td>
    </tr>
  );
}

function Paginacion({ paginaActual, totalPaginas, paginas, inicio, fin, total, onCambiar }) {
  if (total === 0) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-linea/70 bg-papel/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-[11px] text-tinta/50">
        Mostrando{' '}
        <span className="dato-clinico font-semibold text-tinta/75">
          {inicio}–{fin}
        </span>{' '}
        de <span className="dato-clinico font-semibold text-tinta/75">{total}</span> expedientes
      </p>

      {totalPaginas > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onCambiar(paginaActual - 1)}
            disabled={paginaActual === 1}
            aria-label="Página anterior"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-linea bg-white text-tinta/55 transition hover:border-carmesi/30 hover:text-carmesi disabled:pointer-events-none disabled:opacity-35"
          >
            <ChevronLeft size={15} />
          </button>

          <div className="hidden items-center gap-1 sm:flex">
            {paginas.map((item) =>
              typeof item === 'number' ? (
                <button
                  key={item}
                  type="button"
                  onClick={() => onCambiar(item)}
                  aria-current={item === paginaActual ? 'page' : undefined}
                  className={`dato-clinico grid h-8 min-w-8 place-items-center rounded-lg px-2 text-[11px] font-semibold transition ${
                    item === paginaActual
                      ? 'bg-carmesi text-white shadow-sm'
                      : 'text-tinta/55 hover:bg-white hover:text-tinta'
                  }`}
                >
                  {item}
                </button>
              ) : (
                <span
                  key={item}
                  className="grid h-8 w-5 place-items-center text-[11px] text-tinta/30"
                >
                  …
                </span>
              )
            )}
          </div>

          <span className="dato-clinico px-2 text-[11px] font-medium text-tinta/55 sm:hidden">
            {paginaActual} / {totalPaginas}
          </span>

          <button
            type="button"
            onClick={() => onCambiar(paginaActual + 1)}
            disabled={paginaActual === totalPaginas}
            aria-label="Página siguiente"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-linea bg-white text-tinta/55 transition hover:border-carmesi/30 hover:text-carmesi disabled:pointer-events-none disabled:opacity-35"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

function EsqueletoCartera() {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, indice) => (
          <div key={indice} className="rounded-2xl border border-linea bg-white p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="skeleton h-3 w-20" />
                <div className="skeleton h-8 w-12" />
              </div>
              <div className="skeleton h-9 w-9 rounded-xl" />
            </div>
            <div className="skeleton mt-4 h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="space-y-4 border-b border-linea/70 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="skeleton h-11 w-full rounded-2xl sm:max-w-md" />
            <div className="flex gap-2">
              <div className="skeleton h-11 w-full rounded-2xl sm:w-44" />
              <div className="skeleton hidden h-11 w-32 rounded-2xl md:block" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="skeleton h-10 w-full max-w-md rounded-2xl" />
            <div className="skeleton hidden h-3 w-28 sm:block" />
          </div>
        </div>

        <div className="hidden md:block">
          {Array.from({ length: 5 }).map((_, indice) => (
            <div
              key={indice}
              className="flex items-center gap-4 border-b border-linea/60 px-5 py-4 last:border-0"
            >
              <div className="skeleton h-11 w-11 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3.5 w-44" />
                <div className="skeleton h-2.5 w-56" />
              </div>
              <div className="skeleton hidden h-6 w-24 rounded-full lg:block" />
              <div className="skeleton hidden h-6 w-20 rounded-full sm:block" />
            </div>
          ))}
        </div>

        <div className="space-y-3 p-4 md:hidden">
          {Array.from({ length: 3 }).map((_, indice) => (
            <div key={indice} className="skeleton h-44 rounded-2xl" />
          ))}
        </div>
      </div>
    </>
  );
}

export default function Pacientes() {
  const { usuario, esMedico } = useAuth();
  const { notificar } = useToast();
  const { datos, cargando, error, recargar } = useFetch('/pacientes');
  const { datos: medicos } = useFetch('/medicos');

  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [orden, setOrden] = useState('nombre-asc');
  const [vista, setVista] = useState('tabla');
  const [pagina, setPagina] = useState(1);
  const buscadorRef = useRef(null);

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

  const pacientes = useMemo(() => datos ?? [], [datos]);
  const listaMedicos = useMemo(() => medicos ?? [], [medicos]);

  useEffect(() => {
    if (!modalAbierto || formulario.medico_tratante_id) return;
    const porDefecto = esMedico ? usuario?.medico?.id : listaMedicos[0]?.id;
    if (porDefecto) {
      setFormulario((previo) => ({ ...previo, medico_tratante_id: porDefecto }));
    }
  }, [modalAbierto, formulario.medico_tratante_id, esMedico, usuario, listaMedicos]);

  useEffect(() => {
    setPagina(1);
  }, [busqueda, filtro, orden, vista]);

  useEffect(() => {
    const alPresionar = (evento) => {
      if (evento.key !== '/' || evento.ctrlKey || evento.metaKey || evento.altKey) return;
      if (modalAbierto || modalPreAbierto) return;
      const activo = document.activeElement;
      const etiqueta = activo?.tagName;
      if (
        etiqueta === 'INPUT' ||
        etiqueta === 'TEXTAREA' ||
        etiqueta === 'SELECT' ||
        activo?.isContentEditable
      ) {
        return;
      }
      evento.preventDefault();
      buscadorRef.current?.focus();
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [modalAbierto, modalPreAbierto]);

  const filtrados = useMemo(() => {
    const texto = normalizarTexto(busqueda.trim());
    const soloDigitos = texto.replace(/\D/g, '');
    const compacto = texto.replace(/[^a-z0-9]/g, '');

    const lista = pacientes.filter((paciente) => {
      if (texto) {
        const nombre = normalizarTexto(paciente.nombre);
        const email = normalizarTexto(paciente.email || '');
        const cedula = normalizarTexto(paciente.cedula || '');
        const cedulaCompacta = cedula.replace(/[^a-z0-9]/g, '');
        const telefono = normalizarTexto(paciente.telefono_contacto || '');
        const coincideTexto = nombre.includes(texto) || email.includes(texto);
        const coincideCedula = compacto.length >= 3 && cedulaCompacta.includes(compacto);
        const coincideTelefono =
          soloDigitos.length >= 3 && telefono.replace(/\D/g, '').includes(soloDigitos);
        if (!coincideTexto && !coincideCedula && !coincideTelefono) return false;
      }

      if (filtro === 'tratamiento') return Boolean(paciente.tratamiento_activo);
      if (filtro === 'compartido') return Boolean(paciente.compartir_con_otros_medicos);
      if (filtro === 'privado') return !paciente.compartir_con_otros_medicos;
      return true;
    });

    const compararNombre = (a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es');
    const compararEdad = (a, b, ascendente) => {
      if (a.edad == null && b.edad == null) return compararNombre(a, b);
      if (a.edad == null) return 1;
      if (b.edad == null) return -1;
      return ascendente ? a.edad - b.edad : b.edad - a.edad;
    };

    return lista.sort((a, b) => {
      if (orden === 'nombre-desc') return compararNombre(b, a);
      if (orden === 'edad-asc') return compararEdad(a, b, true);
      if (orden === 'edad-desc') return compararEdad(a, b, false);
      if (orden === 'tratamiento') {
        return (
          Number(Boolean(b.tratamiento_activo)) - Number(Boolean(a.tratamiento_activo)) ||
          compararNombre(a, b)
        );
      }
      return compararNombre(a, b);
    });
  }, [pacientes, busqueda, filtro, orden]);

  const compartidos = pacientes.filter((paciente) => paciente.compartir_con_otros_medicos).length;
  const conTratamiento = pacientes.filter((paciente) => paciente.tratamiento_activo).length;
  const privados = pacientes.length - compartidos;
  const hayFiltrosActivos = Boolean(busqueda.trim()) || filtro !== 'todos';

  const porcentaje = (valor) =>
    pacientes.length ? Math.round((valor / pacientes.length) * 100) : 0;

  const conteosFiltro = {
    todos: pacientes.length,
    tratamiento: conTratamiento,
    compartido: compartidos,
    privado: privados,
  };

  const tarjetas = [
    {
      clave: 'todos',
      etiqueta: 'Pacientes',
      valor: pacientes.length,
      detalle: 'Cartera de la unidad',
      porcentaje: pacientes.length ? 100 : 0,
      icono: Users,
      tono: 'oscuro',
    },
    {
      clave: 'tratamiento',
      etiqueta: 'En tratamiento',
      valor: conTratamiento,
      detalle: 'Seguimiento activo',
      porcentaje: porcentaje(conTratamiento),
      icono: HeartPulse,
      tono: 'imagen',
    },
    {
      clave: 'compartido',
      etiqueta: 'Compartidos',
      valor: compartidos,
      detalle: 'Visibles al equipo',
      porcentaje: porcentaje(compartidos),
      icono: Share2,
      tono: 'biometria',
    },
    {
      clave: 'privado',
      etiqueta: 'Privados',
      valor: privados,
      detalle: 'Solo médico tratante',
      porcentaje: porcentaje(privados),
      icono: Lock,
      tono: 'otro',
    },
  ];

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = filtrados.length ? (paginaActual - 1) * POR_PAGINA + 1 : 0;
  const fin = Math.min(paginaActual * POR_PAGINA, filtrados.length);
  const paginados = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  const paginas = useMemo(() => {
    if (totalPaginas <= 5) {
      return Array.from({ length: totalPaginas }, (_, indice) => indice + 1);
    }
    const candidatas = [1, paginaActual - 1, paginaActual, paginaActual + 1, totalPaginas]
      .filter((numero) => numero >= 1 && numero <= totalPaginas)
      .sort((a, b) => a - b);
    const unicas = [...new Set(candidatas)];
    const resultado = [];
    unicas.forEach((numero, indice) => {
      if (indice > 0 && numero - unicas[indice - 1] > 1) {
        resultado.push(`separador-${numero}`);
      }
      resultado.push(numero);
    });
    return resultado;
  }, [totalPaginas, paginaActual]);

  const resumenHeader = datos
    ? `${pacientes.length} ${pacientes.length === 1 ? 'expediente' : 'expedientes'}`
    : error
      ? 'Cartera no disponible'
      : 'Cargando cartera…';

  const seleccionarFiltro = (clave) => {
    setFiltro((actual) => (actual === clave && clave !== 'todos' ? 'todos' : clave));
    setPagina(1);
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltro('todos');
    setPagina(1);
  };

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
    <div className="space-y-5 pb-6">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-tinta via-carmesi-oscuro to-carmesi px-5 py-6 text-white shadow-[0_28px_60px_-38px_rgba(94,10,22,0.85)] sm:px-7 sm:py-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-cat-imagen/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px]" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              Cartera clínica
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Pacientes de la unidad
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
              Consulte expedientes, tratamientos y visibilidad del historial clínico desde un
              solo lugar.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-white/60">
              <span className="inline-flex items-center gap-1.5">
                <Users size={13} className="text-white/45" />
                {resumenHeader}
              </span>
              <span className="hidden h-3 w-px bg-white/20 sm:block" />
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-white/45" />
                Acceso según rol clínico
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
            <button
              type="button"
              onClick={abrirModalPre}
              className="btn border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white backdrop-blur hover:bg-white/15 active:scale-[0.99]"
            >
              <ClipboardPlus size={16} />
              Pre-registrar paciente
            </button>
            <button
              type="button"
              onClick={abrirModal}
              className="btn bg-white px-4 py-2.5 text-sm text-carmesi shadow-lg shadow-black/10 hover:bg-papel active:scale-[0.99]"
            >
              <UserPlus size={16} />
              Nuevo paciente
            </button>
          </div>
        </div>
      </header>

      {cargando && !datos && <EsqueletoCartera />}
      {!cargando && error && !datos && (
        <ErrorEstado error={error} onReintentar={recargar} />
      )}

      {datos && (
        <>
          <section
            aria-label="Resumen de la cartera"
            className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          >
            {tarjetas.map((tarjeta) => {
              const Icono = tarjeta.icono;
              const estilo = ESTILOS_TARJETA[tarjeta.tono];
              const activa = filtro === tarjeta.clave;
              return (
                <button
                  key={tarjeta.clave}
                  type="button"
                  onClick={() => seleccionarFiltro(tarjeta.clave)}
                  aria-pressed={activa}
                  title={
                    activa && tarjeta.clave !== 'todos'
                      ? 'Volver a mostrar todos los pacientes'
                      : `Filtrar: ${tarjeta.etiqueta}`
                  }
                  className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-carmesi/20 sm:p-5 ${estilo.base} ${
                    activa
                      ? `ring-2 ring-offset-2 ring-offset-papel ${estilo.activo}`
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className={`text-[11px] font-semibold leading-tight ${estilo.etiqueta}`}
                      >
                        {tarjeta.etiqueta}
                      </p>
                      <p
                        className={`dato-clinico mt-1.5 text-3xl font-medium leading-none tracking-tight ${estilo.valor}`}
                      >
                        {tarjeta.valor}
                      </p>
                    </div>
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset transition duration-200 group-hover:scale-105 ${estilo.icono}`}
                    >
                      <Icono size={17} strokeWidth={1.9} />
                    </span>
                  </div>

                  <div className="mt-4">
                    <div
                      className={`flex items-center justify-between gap-2 text-[10px] font-medium ${estilo.detalle}`}
                    >
                      <span className="truncate">{tarjeta.detalle}</span>
                      <span className="dato-clinico shrink-0">{tarjeta.porcentaje}%</span>
                    </div>
                    <div
                      className={`mt-1.5 h-1.5 overflow-hidden rounded-full ${estilo.pista}`}
                    >
                      <span
                        className={`block h-full rounded-full transition-[width] duration-500 ${estilo.barra}`}
                        style={{ width: `${tarjeta.porcentaje}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </section>

          <section className="card overflow-hidden">
            <div className="border-b border-linea/70 p-4 sm:p-5">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="relative w-full xl:max-w-md">
                  <Search
                    size={17}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/35"
                  />
                  <input
                    ref={buscadorRef}
                    type="search"
                    value={busqueda}
                    onChange={(evento) => setBusqueda(evento.target.value)}
                    onKeyDown={(evento) => {
                      if (evento.key === 'Escape') {
                        setBusqueda('');
                        evento.currentTarget.blur();
                      }
                    }}
                    placeholder="Buscar por nombre, cédula, correo o teléfono…"
                    className="h-11 w-full rounded-2xl border border-linea bg-papel/50 pl-11 pr-16 text-sm text-tinta outline-none transition placeholder:text-tinta/35 focus:border-carmesi focus:bg-white focus:ring-4 focus:ring-carmesi/10 [&::-webkit-search-cancel-button]:hidden"
                    aria-label="Buscar pacientes"
                  />
                  {busqueda ? (
                    <button
                      type="button"
                      onClick={() => {
                        setBusqueda('');
                        buscadorRef.current?.focus();
                      }}
                      className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-tinta/35 transition hover:bg-tinta/5 hover:text-tinta"
                      aria-label="Limpiar búsqueda"
                    >
                      <X size={15} />
                    </button>
                  ) : (
                    <kbd className="dato-clinico pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-linea bg-white px-1.5 py-0.5 text-[10px] font-medium text-tinta/35 shadow-sm sm:block">
                      /
                    </kbd>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-0 flex-1 sm:flex-none">
                    <ArrowDownUp
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-tinta/35"
                    />
                    <select
                      value={orden}
                      onChange={(evento) => setOrden(evento.target.value)}
                      className="h-11 w-full appearance-none rounded-2xl border border-linea bg-white pl-9 pr-9 text-xs font-semibold text-tinta/65 outline-none transition hover:border-carmesi/25 focus:border-carmesi focus:ring-4 focus:ring-carmesi/10 sm:w-[210px]"
                      aria-label="Ordenar pacientes"
                    >
                      {OPCIONES_ORDEN.map((opcion) => (
                        <option key={opcion.valor} value={opcion.valor}>
                          {opcion.etiqueta}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-tinta/35"
                    />
                  </div>

                  <div
                    className="hidden items-center gap-1 rounded-2xl border border-linea bg-papel p-1 md:flex"
                    role="group"
                    aria-label="Tipo de vista"
                  >
                    <button
                      type="button"
                      onClick={() => setVista('tabla')}
                      aria-pressed={vista === 'tabla'}
                      title="Vista de tabla"
                      className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
                        vista === 'tabla'
                          ? 'bg-white text-carmesi shadow-sm ring-1 ring-linea'
                          : 'text-tinta/50 hover:text-tinta'
                      }`}
                    >
                      <List size={14} />
                      Tabla
                    </button>
                    <button
                      type="button"
                      onClick={() => setVista('tarjetas')}
                      aria-pressed={vista === 'tarjetas'}
                      title="Vista de tarjetas"
                      className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
                        vista === 'tarjetas'
                          ? 'bg-white text-carmesi shadow-sm ring-1 ring-linea'
                          : 'text-tinta/50 hover:text-tinta'
                      }`}
                    >
                      <LayoutGrid size={14} />
                      Tarjetas
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div
                  className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-papel p-1 ring-1 ring-inset ring-linea/70"
                  role="group"
                  aria-label="Filtrar pacientes"
                >
                  {FILTROS.map((opcion) => {
                    const Icono = opcion.icono;
                    const activo = filtro === opcion.clave;
                    return (
                      <button
                        key={opcion.clave}
                        type="button"
                        onClick={() => seleccionarFiltro(opcion.clave)}
                        aria-pressed={activo}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold transition sm:text-xs ${
                          activo
                            ? 'bg-white text-carmesi shadow-sm ring-1 ring-linea'
                            : 'text-tinta/55 hover:bg-white/60 hover:text-tinta'
                        }`}
                      >
                        <Icono size={13} />
                        {opcion.etiqueta}
                        <span
                          className={`dato-clinico rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            activo
                              ? 'bg-carmesi/10 text-carmesi'
                              : 'bg-white/80 text-tinta/45'
                          }`}
                        >
                          {conteosFiltro[opcion.clave]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <p className="text-[11px] text-tinta/50" aria-live="polite">
                    <span className="dato-clinico font-semibold text-tinta/75">
                      {filtrados.length}
                    </span>{' '}
                    de{' '}
                    <span className="dato-clinico font-semibold text-tinta/75">
                      {pacientes.length}
                    </span>{' '}
                    expedientes
                  </p>
                  {hayFiltrosActivos && (
                    <button
                      type="button"
                      onClick={limpiarFiltros}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-carmesi transition hover:bg-carmesi/5"
                    >
                      <X size={12} />
                      Limpiar
                    </button>
                  )}
                </div>
              </div>
            </div>

            {filtrados.length === 0 ? (
              <EmptyState
                icono={hayFiltrosActivos ? SearchX : Users}
                titulo={hayFiltrosActivos ? 'Sin coincidencias' : 'Aún no hay pacientes'}
                descripcion={
                  hayFiltrosActivos
                    ? 'No encontramos expedientes con los criterios actuales. Pruebe con otro nombre, cédula o cambie el filtro.'
                    : 'Registre al primer paciente para comenzar a construir la cartera clínica de la unidad.'
                }
                accion={
                  hayFiltrosActivos ? (
                    <button
                      type="button"
                      onClick={limpiarFiltros}
                      className="btn-secondary btn-sm"
                    >
                      <FilterX size={14} />
                      Limpiar filtros
                    </button>
                  ) : (
                    <button type="button" onClick={abrirModal} className="btn-primary btn-sm">
                      <UserPlus size={14} />
                      Nuevo paciente
                    </button>
                  )
                }
              />
            ) : (
              <>
                {vista === 'tabla' && (
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[980px] text-left text-sm">
                      <caption className="sr-only">Listado de pacientes</caption>
                      <thead>
                        <tr className="border-b border-linea bg-papel/60">
                          <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-tinta/45">
                            Paciente
                          </th>
                          <th className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-tinta/45">
                            Edad
                          </th>
                          <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-tinta/45">
                            Contacto
                          </th>
                          <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-tinta/45">
                            Médico tratante
                          </th>
                          <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-tinta/45">
                            Tratamiento
                          </th>
                          <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-tinta/45">
                            Historial
                          </th>
                          <th className="px-5 py-3" aria-label="Abrir expediente" />
                        </tr>
                      </thead>
                      <tbody>
                        {paginados.map((paciente) => (
                          <FilaPaciente key={paciente.id} paciente={paciente} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div
                  className={
                    vista === 'tarjetas'
                      ? 'grid gap-3 p-3 sm:grid-cols-2 sm:gap-4 sm:p-5 xl:grid-cols-3'
                      : 'grid gap-3 p-3 md:hidden'
                  }
                >
                  {paginados.map((paciente) => (
                    <TarjetaPaciente key={paciente.id} paciente={paciente} />
                  ))}
                </div>
              </>
            )}

            <Paginacion
              paginaActual={paginaActual}
              totalPaginas={totalPaginas}
              paginas={paginas}
              inicio={inicio}
              fin={fin}
              total={filtrados.length}
              onCambiar={(numero) =>
                setPagina(Math.min(Math.max(1, numero), totalPaginas))
              }
            />
          </section>
        </>
      )}

      <Modal
        abierto={modalAbierto}
        onCerrar={cerrarModal}
        titulo={creado ? 'Paciente creado' : 'Nuevo paciente'}
        descripcion={
          creado
            ? 'El expediente ya está disponible en la cartera de la unidad.'
            : 'Complete los datos básicos para dar de alta al paciente en el portal.'
        }
        ancho={creado ? 'max-w-lg' : 'max-w-xl'}
        pie={
          creado ? (
            <div className="flex justify-end">
              <button type="button" onClick={cerrarModal} className="btn-primary">
                Entendido
              </button>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cerrarModal}
                disabled={creando}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="form-nuevo-paciente"
                disabled={creando}
                className="btn-primary"
              >
                {creando ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <UserPlus size={16} />
                )}
                {creando ? 'Creando…' : 'Crear paciente'}
              </button>
            </div>
          )
        }
      >
        {creado ? (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cat-biometria-bg via-white to-papel p-4 ring-1 ring-cat-biometria/15">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cat-biometria text-white shadow-sm shadow-cat-biometria/20">
                  <Check size={22} strokeWidth={2.4} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-tinta">
                    {creado.paciente?.nombre}
                  </p>
                  <p className="mt-0.5 text-xs text-tinta/55">
                    Expediente creado y listo para usar
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-linea bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-linea/70 bg-papel/60 px-4 py-3">
                <p className="flex items-center gap-2 text-xs font-semibold text-tinta">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-carmesi/10 text-carmesi">
                    <ShieldCheck size={14} />
                  </span>
                  Credenciales de acceso
                </p>
                <span className="rounded-full bg-carmesi/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-carmesi">
                  Uso único
                </span>
              </div>

              <div className="divide-y divide-linea/60">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <span className="shrink-0 text-xs text-tinta/50">Correo</span>
                  <span className="truncate text-sm font-semibold text-tinta">
                    {creado.credenciales?.email}
                  </span>
                </div>
                <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="shrink-0 text-xs text-tinta/50">Contraseña temporal</span>
                  <code className="dato-clinico inline-flex w-fit max-w-full items-center rounded-lg border border-linea bg-papel px-3 py-1.5 text-sm font-medium tracking-wide text-tinta">
                    {creado.credenciales?.password_temporal ||
                      'Definida por el usuario'}
                  </code>
                </div>
              </div>

              {creado.credenciales?.password_temporal && (
                <div className="border-t border-linea/70 p-3">
                  <button
                    type="button"
                    onClick={copiarCredenciales}
                    className={`btn w-full ${
                      copiado
                        ? 'bg-cat-biometria-bg text-cat-biometria ring-1 ring-inset ring-cat-biometria/20'
                        : 'border border-linea bg-papel text-tinta/70 hover:border-carmesi/25 hover:bg-carmesi/[0.04] hover:text-carmesi'
                    }`}
                  >
                    {copiado ? <Check size={15} /> : <Copy size={15} />}
                    {copiado ? 'Credenciales copiadas' : 'Copiar credenciales'}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-papel px-3.5 py-3 text-[11px] leading-relaxed text-tinta/55 ring-1 ring-inset ring-linea/70">
              <Info size={14} className="mt-0.5 shrink-0 text-carmesi/70" />
              <p>
                Guarde la contraseña temporal: no se volverá a mostrar. El paciente podrá
                cambiarla desde su perfil cuando inicie sesión.
              </p>
            </div>
          </div>
        ) : (
          <form id="form-nuevo-paciente" onSubmit={crearPaciente} className="space-y-5">
            <div className="flex items-start gap-2.5 rounded-xl border border-linea/70 bg-papel/70 px-3.5 py-3 text-[11px] leading-relaxed text-tinta/60">
              <KeyRound size={14} className="mt-0.5 shrink-0 text-carmesi/75" />
              <p>
                Se generará una{' '}
                <span className="font-semibold text-tinta/75">contraseña temporal</span> que
                solo se mostrará una vez al finalizar. El paciente podrá cambiarla después.
              </p>
            </div>

            <div className="space-y-4">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-tinta/40">
                <UserRound size={13} />
                Datos personales
              </p>

              <div>
                <label className="label" htmlFor="nuevo-nombre">
                  Nombre completo <span className="text-carmesi">*</span>
                </label>
                <input
                  id="nuevo-nombre"
                  className="input"
                  value={formulario.nombre}
                  onChange={(evento) => cambiarCampo('nombre', evento.target.value)}
                  placeholder="Nombre y apellido"
                  autoComplete="off"
                  maxLength={120}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="nuevo-email">
                    Correo electrónico <span className="text-carmesi">*</span>
                  </label>
                  <input
                    id="nuevo-email"
                    type="email"
                    className="input"
                    value={formulario.email}
                    onChange={(evento) => cambiarCampo('email', evento.target.value)}
                    placeholder="paciente@correo.com"
                    autoComplete="off"
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="nuevo-cedula">
                    Cédula{' '}
                    <span className="font-normal text-tinta/40">(opcional)</span>
                  </label>
                  <input
                    id="nuevo-cedula"
                    className="input"
                    value={formulario.cedula}
                    onChange={(evento) => cambiarCampo('cedula', evento.target.value)}
                    placeholder="V12345678"
                    autoComplete="off"
                    maxLength={20}
                  />
                  <p className="mt-1 text-[11px] text-tinta/50">
                    El paciente podrá iniciar sesión con esta cédula.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="nuevo-telefono">
                    Teléfono <span className="font-normal text-tinta/40">(opcional)</span>
                  </label>
                  <input
                    id="nuevo-telefono"
                    type="tel"
                    className="input"
                    value={formulario.telefono_contacto}
                    onChange={(evento) =>
                      cambiarCampo('telefono_contacto', evento.target.value)
                    }
                    placeholder="+58 414-000-0000"
                    autoComplete="off"
                    maxLength={40}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="nuevo-nacimiento">
                    Fecha de nacimiento{' '}
                    <span className="font-normal text-tinta/40">(opcional)</span>
                  </label>
                  <input
                    id="nuevo-nacimiento"
                    type="date"
                    max={hoyISO()}
                    className="input"
                    value={formulario.fecha_nacimiento}
                    onChange={(evento) =>
                      cambiarCampo('fecha_nacimiento', evento.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-linea/70 pt-5">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-tinta/40">
                <Stethoscope size={13} />
                Seguimiento clínico
              </p>

              <div>
                <label className="label" htmlFor="nuevo-tratante">
                  Médico tratante{' '}
                  <span className="font-normal text-tinta/40">(opcional)</span>
                </label>
                <select
                  id="nuevo-tratante"
                  className="input"
                  value={formulario.medico_tratante_id}
                  onChange={(evento) =>
                    cambiarCampo('medico_tratante_id', evento.target.value)
                  }
                  disabled={esMedico}
                >
                  <option value="">Sin asignar (se define en la consulta)</option>
                  {listaMedicos.map((medico) => (
                    <option key={medico.id} value={medico.id}>
                      {medico.nombre} — {medico.especialidad}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-tinta/50">
                  {esMedico
                    ? 'El paciente quedará a su cargo como médico tratante.'
                    : 'Puede dejarlo sin asignar y definirlo en la primera consulta.'}
                </p>
              </div>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-carmesi/15 ${
                  formulario.compartir_con_otros_medicos
                    ? 'border-carmesi/25 bg-carmesi/[0.035]'
                    : 'border-linea bg-papel/60 hover:border-carmesi/20 hover:bg-papel'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formulario.compartir_con_otros_medicos}
                  onChange={(evento) =>
                    cambiarCampo('compartir_con_otros_medicos', evento.target.checked)
                  }
                  className="sr-only"
                />
                <span
                  className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset transition ${
                    formulario.compartir_con_otros_medicos
                      ? 'bg-carmesi text-white ring-carmesi/20'
                      : 'bg-white text-tinta/45 ring-linea'
                  }`}
                >
                  {formulario.compartir_con_otros_medicos ? (
                    <Share2 size={16} />
                  ) : (
                    <Lock size={16} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-tinta">
                    Compartir historial con otros médicos
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-tinta/55">
                    {formulario.compartir_con_otros_medicos
                      ? 'Cualquier médico de la unidad podrá consultar el expediente.'
                      : 'Solo el médico tratante podrá ver el expediente completo.'}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`relative mt-1 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${
                    formulario.compartir_con_otros_medicos ? 'bg-carmesi' : 'bg-linea'
                  }`}
                >
                  <span
                    className={`ml-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                      formulario.compartir_con_otros_medicos
                        ? 'translate-x-4'
                        : 'translate-x-0'
                    }`}
                  />
                </span>
              </label>
            </div>

            {errorFormulario && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-alerta-clinica/20 bg-alerta-clinica/[0.06] px-3.5 py-3 text-xs font-medium leading-relaxed text-alerta-clinica"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                {errorFormulario}
              </p>
            )}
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
        pie={
          preCreado ? (
            <div className="flex justify-end">
              <button type="button" onClick={cerrarModalPre} className="btn-primary">
                Entendido
              </button>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cerrarModalPre}
                disabled={creandoPre}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="form-pre-registro"
                disabled={creandoPre}
                className="btn-primary"
              >
                {creandoPre ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ClipboardPlus size={16} />
                )}
                {creandoPre ? 'Pre-registrando…' : 'Pre-registrar paciente'}
              </button>
            </div>
          )
        }
      >
        {preCreado ? (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cat-biometria-bg via-white to-papel p-4 ring-1 ring-cat-biometria/15">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cat-biometria text-white shadow-sm shadow-cat-biometria/20">
                  <Check size={22} strokeWidth={2.4} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-tinta">
                    {preCreado.paciente?.nombre || formPre.nombre}
                  </p>
                  <p className="mt-0.5 text-xs text-tinta/55">
                    Cédula {preCreado.usuario?.cedula || formPre.cedula} · Cuenta pendiente
                    de activación
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-linea bg-white p-4">
              <p className="flex items-center gap-2 text-xs font-semibold text-tinta">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-carmesi/10 text-carmesi">
                  <KeyRound size={14} />
                </span>
                ¿Cómo accede el paciente?
              </p>

              <ol className="mt-4 space-y-3">
                {[
                  'Ingrese a la página de activación de cuenta.',
                  'Identifíquese con su número de cédula.',
                  'Cree su contraseña personal y acceda al portal.',
                ].map((paso, indice) => (
                  <li
                    key={paso}
                    className="flex items-start gap-2.5 text-xs leading-snug text-tinta/65"
                  >
                    <span className="dato-clinico grid h-5 w-5 shrink-0 place-items-center rounded-full bg-carmesi/10 text-[10px] font-semibold text-carmesi">
                      {indice + 1}
                    </span>
                    <span className="pt-0.5">{paso}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-papel px-3 py-2 ring-1 ring-inset ring-linea/70">
                <Link2 size={13} className="shrink-0 text-tinta/35" />
                <code className="dato-clinico min-w-0 flex-1 truncate text-[11px] text-tinta/55">
                  /activar-cuenta
                </code>
                <button
                  type="button"
                  onClick={copiarEnlaceActivacion}
                  aria-label="Copiar enlace de activación"
                  className="btn-secondary btn-sm shrink-0"
                >
                  {enlaceCopiado ? <Check size={13} /> : <Copy size={13} />}
                  {enlaceCopiado ? 'Copiado' : 'Copiar enlace'}
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-papel px-3.5 py-3 text-[11px] leading-relaxed text-tinta/55 ring-1 ring-inset ring-linea/70">
              <Info size={14} className="mt-0.5 shrink-0 text-carmesi/70" />
              <p>
                {preCreado.mensaje ||
                  'El paciente debe activar su cuenta para acceder al portal.'}
              </p>
            </div>
          </div>
        ) : (
          <form id="form-pre-registro" onSubmit={crearPreRegistro} className="space-y-5">
            <div className="flex items-start gap-2.5 rounded-xl border border-cat-biometria/15 bg-cat-biometria-bg/70 px-3.5 py-3 text-[11px] leading-relaxed text-cat-biometria">
              <ShieldCheck size={14} className="mt-0.5 shrink-0" />
              <p>
                No se crea contraseña. La cuenta nace desactivada y el paciente la activa
                después con su cédula.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label" htmlFor="pre-nombre">
                  Nombre completo <span className="text-carmesi">*</span>
                </label>
                <input
                  id="pre-nombre"
                  className="input"
                  value={formPre.nombre}
                  onChange={(evento) => cambiarCampoPre('nombre', evento.target.value)}
                  placeholder="Nombre y apellido"
                  autoComplete="off"
                  maxLength={120}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="pre-cedula">
                    Cédula <span className="text-carmesi">*</span>
                  </label>
                  <input
                    id="pre-cedula"
                    className="input"
                    value={formPre.cedula}
                    onChange={(evento) => cambiarCampoPre('cedula', evento.target.value)}
                    placeholder="V12345678"
                    autoComplete="off"
                    maxLength={20}
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="pre-telefono">
                    Teléfono{' '}
                    <span className="font-normal text-tinta/40">(opcional)</span>
                  </label>
                  <input
                    id="pre-telefono"
                    type="tel"
                    className="input"
                    value={formPre.telefono}
                    onChange={(evento) => cambiarCampoPre('telefono', evento.target.value)}
                    placeholder="+58 414-000-0000"
                    autoComplete="off"
                    maxLength={40}
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="pre-email">
                  Correo electrónico{' '}
                  <span className="font-normal text-tinta/40">(opcional)</span>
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
            </div>

            {errorPre && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-alerta-clinica/20 bg-alerta-clinica/[0.06] px-3.5 py-3 text-xs font-medium leading-relaxed text-alerta-clinica"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                {errorPre}
              </p>
            )}
          </form>
        )}
      </Modal>
    </div>
  );
}


