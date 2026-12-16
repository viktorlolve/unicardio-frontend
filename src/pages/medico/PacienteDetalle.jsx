import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Cake,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Download,
  FileHeart,
  FileText,
  FlaskConical,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  Pill,
  Plus,
  Share2,
  Upload,
  UserRound,
} from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import FormularioEstudioDinamico from '../../components/estudios/FormularioEstudioDinamico.jsx';
import HistorialTimeline from '../../components/estudios/HistorialTimeline.jsx';
import FichaClinica from '../../components/pacientes/FichaClinica.jsx';
import FormularioResultados from '../../components/laboratorio/FormularioResultados.jsx';
import SolicitarExamen from '../../components/laboratorio/SolicitarExamen.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import {
  configEstadoCita,
  configEstadoExamen,
  configEstadoTratamiento,
  configTipoDocumento,
} from '../../data/estados.js';
import {
  diaNumeroYMD,
  diaSemanaYMD,
  fechaCalendario,
  fechaInput,
  fechaMedia,
  hora,
  hoyISO,
  mesCortoYMD,
  rangoReferencia,
} from '../../utils/formato.js';

const TABS = [
  { clave: 'resumen', etiqueta: 'Resumen' },
  { clave: 'documentos', etiqueta: 'Documentos' },
  { clave: 'tratamientos', etiqueta: 'Tratamientos' },
  { clave: 'laboratorio', etiqueta: 'Laboratorio' },
  { clave: 'citas', etiqueta: 'Citas' },
];

const TABS_MEDICO = [
  { clave: 'ficha', etiqueta: 'Ficha clínica' },
  { clave: 'historial', etiqueta: 'Historial' },
];

const DOC_INICIAL = { nombre_archivo: '', tipo: 'otro', fecha: hoyISO(), url: '' };
const TRAT_INICIAL = {
  nombre_tratamiento: '',
  descripcion: '',
  fecha_inicio: hoyISO(),
  duracion_estimada_texto: '',
  estado: 'activo',
  recomendaciones_proxima_consulta: '',
};

export default function PacienteDetalle() {
  const { id } = useParams();
  const { usuario, esMedico, esStaff } = useAuth();
  const { notificar } = useToast();
  const { datos, cargando, error, recargar, setDatos } = useFetch(`/pacientes/${id}`);
  const { datos: estadoStorage } = useFetch('/documentos/estado-storage');

  const [tab, setTab] = useState('resumen');
  const [modalDoc, setModalDoc] = useState(false);
  const [archivoDoc, setArchivoDoc] = useState(null);
  const [modalTrat, setModalTrat] = useState(false);
  const [modalExamen, setModalExamen] = useState(false);
  const [examenCargar, setExamenCargar] = useState(null);
  const [finalizar, setFinalizar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [docForm, setDocForm] = useState(DOC_INICIAL);
  const [tratForm, setTratForm] = useState(TRAT_INICIAL);
  const [actualizandoShare, setActualizandoShare] = useState(false);
  const [modalEstudio, setModalEstudio] = useState(false);
  const [tipoEstudioId, setTipoEstudioId] = useState('');
  const [estudioEditar, setEstudioEditar] = useState(null);

  const {
    datos: historial,
    cargando: cargandoHistorial,
    error: errorHistorial,
    recargar: recargarHistorial,
  } = useFetch(`/pacientes/${id}/historial`, {
    activo: esMedico && tab === 'historial',
  });
  const { datos: tiposEstudio } = useFetch(
    '/tipos-estudio?incluir_inactivos=true',
    { activo: esMedico && (modalEstudio || Boolean(estudioEditar)) }
  );

  const tabs = esMedico ? [TABS[0], ...TABS_MEDICO, ...TABS.slice(1)] : TABS;
  const estudiosHistorial = historial?.estudios ?? [];
  const tiposActivos = useMemo(
    () => (tiposEstudio ?? []).filter((tipo) => tipo.activo !== false),
    [tiposEstudio]
  );
  const tipoSeleccionado =
    (tiposEstudio ?? []).find((tipo) => tipo.id === tipoEstudioId) ?? null;

  const archivosDisponibles = Boolean(estadoStorage?.archivos);
  const maxBytesDoc = estadoStorage?.max_bytes ?? 25 * 1024 * 1024;
  const documentos = datos?.documentos ?? [];
  const tratamientos = datos?.tratamientos ?? [];
  const examenes = datos?.examenes ?? [];
  const citas = datos?.citas ?? [];

  const esTratante = esMedico && usuario?.medico?.id === datos?.medico_tratante_id;
  const compartido = Boolean(datos?.compartir_con_otros_medicos);

  const proximaCita =
    datos?.proxima_cita ??
    citas.find((cita) =>
      ['apartada', 'confirmada', 'recordatorio_enviado'].includes(cita.estado)
    );

  const tratamientoActivo = tratamientos.find((tratamiento) => tratamiento.estado === 'activo');
  const ultimoLaboratorio = examenes.find((examen) => examen.estado === 'cargado');

  const alertas = useMemo(
    () =>
      examenes.flatMap((examen) =>
        examen.resultados
          .filter((resultado) => resultado.fuera_de_rango)
          .map((resultado) => ({
            ...resultado,
            examen: examen.examen?.nombre,
            fecha: examen.fecha,
          }))
      ),
    [examenes]
  );

  const conteos = {
    documentos: documentos.length,
    tratamientos: tratamientos.length,
    laboratorio: examenes.length,
    citas: citas.length,
    historial: estudiosHistorial.length,
  };

  const abrirNuevoEstudio = () => {
    setEstudioEditar(null);
    setTipoEstudioId('');
    setErrorAccion('');
    setModalEstudio(true);
  };

  const abrirEdicionEstudio = (estudio) => {
    setEstudioEditar(estudio);
    setTipoEstudioId(estudio.tipo_estudio_id);
    setErrorAccion('');
    setModalEstudio(true);
  };

  const cerrarModalEstudio = () => {
    setModalEstudio(false);
    setEstudioEditar(null);
    setTipoEstudioId('');
    setErrorAccion('');
  };

  const alGuardarEstudio = () => {
    const actualizando = Boolean(estudioEditar);
    cerrarModalEstudio();
    notificar(actualizando ? 'Estudio actualizado.' : 'Estudio registrado.');
    recargarHistorial(true);
    recargar(true);
  };

  const alternarHistorial = async () => {
    setActualizandoShare(true);
    try {
      const actualizado = await api(`/pacientes/${datos.id}/compartir-historial`, {
        method: 'PATCH',
        body: { compartir: !compartido },
      });
      setDatos((previo) => ({ ...previo, ...actualizado }));
      notificar(
        !compartido
          ? 'Historial compartido con los demás médicos de la unidad.'
          : 'Historial restringido al médico tratante.'
      );
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setActualizandoShare(false);
    }
  };

  const subirDocumento = async (evento) => {
    evento.preventDefault();
    if (archivosDisponibles && !archivoDoc) {
      setErrorAccion('Seleccione el archivo que desea subir.');
      return;
    }
    if (archivosDisponibles && archivoDoc.size > maxBytesDoc) {
      setErrorAccion(
        `El archivo supera el límite de ${Math.round(maxBytesDoc / (1024 * 1024))} MB.`
      );
      return;
    }
    const nombreArchivo = docForm.nombre_archivo.trim() || archivoDoc?.name || '';
    if (!nombreArchivo) {
      setErrorAccion('Indique el nombre del archivo.');
      return;
    }
    setGuardando(true);
    setErrorAccion('');
    try {
      let archivoPath;
      if (archivosDisponibles) {
        const firma = await api('/documentos/url-carga', {
          method: 'POST',
          body: {
            paciente_id: datos.id,
            nombre_archivo: archivoDoc.name,
          },
        });
        let respuestaSubida;
        try {
          respuestaSubida = await fetch(firma.upload_url, {
            method: 'PUT',
            headers: { 'Content-Type': archivoDoc.type || 'application/octet-stream' },
            body: archivoDoc,
          });
        } catch {
          throw new Error(
            'No se pudo subir el archivo. Verifique su conexión e intente nuevamente.'
          );
        }
        if (!respuestaSubida.ok) {
          throw new Error('No se pudo subir el archivo al almacenamiento. Intente nuevamente.');
        }
        archivoPath = firma.archivo_path;
      }
      await api('/documentos', {
        method: 'POST',
        body: {
          paciente_id: datos.id,
          tipo: docForm.tipo,
          nombre_archivo: nombreArchivo,
          fecha: new Date(`${docForm.fecha}T12:00:00Z`).toISOString(),
          archivo_path: archivoPath,
          url: archivosDisponibles ? undefined : docForm.url || undefined,
        },
      });
      notificar(
        archivosDisponibles
          ? 'Documento subido al expediente.'
          : 'Documento registrado en el expediente.'
      );
      setModalDoc(false);
      setDocForm(DOC_INICIAL);
      setArchivoDoc(null);
      recargar(true);
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const crearTratamiento = async (evento) => {
    evento.preventDefault();
    if (!tratForm.nombre_tratamiento.trim()) {
      setErrorAccion('Indique el nombre del tratamiento.');
      return;
    }
    setGuardando(true);
    setErrorAccion('');
    try {
      await api('/tratamientos', {
        method: 'POST',
        body: {
          paciente_id: datos.id,
          ...tratForm,
          descripcion: tratForm.descripcion || undefined,
          duracion_estimada_texto: tratForm.duracion_estimada_texto || undefined,
          recomendaciones_proxima_consulta:
            tratForm.recomendaciones_proxima_consulta || undefined,
        },
      });
      notificar('Tratamiento creado correctamente.');
      setModalTrat(false);
      setTratForm(TRAT_INICIAL);
      recargar(true);
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const confirmarFinalizar = async () => {
    if (!finalizar) return;
    setGuardando(true);
    try {
      await api(`/tratamientos/${finalizar.id}`, {
        method: 'PATCH',
        body: { estado: 'finalizado' },
      });
      notificar('Tratamiento finalizado.');
      setFinalizar(null);
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando && !datos) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-4 w-40" />
        <div className="skeleton h-40 w-full rounded-2xl" />
        <Cargando filas={4} />
      </div>
    );
  }

  if (error && !datos) {
    return <ErrorEstado error={error} onReintentar={recargar} />;
  }

  return (
    <div className="space-y-5">
      <Link
        to="/medico/pacientes"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-500 transition hover:text-ink-900"
      >
        <ArrowLeft size={15} />
        Volver a pacientes
      </Link>

      <section className="card overflow-hidden">
        <div className="relative bg-gradient-to-r from-brand-900 via-brand-900 to-brand-800 px-5 py-6 text-white sm:px-6">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl" />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start">
            <Avatar
              nombre={datos?.nombre}
              tamano="lg"
              className="ring-4 ring-white/15"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  {datos?.nombre}
                </h1>
                {compartido ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-brand-100 ring-1 ring-inset ring-white/15">
                    <Share2 size={11} />
                    Historial compartido
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-brand-100 ring-1 ring-inset ring-white/15">
                    <Lock size={11} />
                    Historial privado
                  </span>
                )}
              </div>

              <div className="mt-4 grid gap-x-8 gap-y-2.5 text-xs sm:grid-cols-2 xl:grid-cols-4">
                <span className="flex items-center gap-2 text-brand-100/70">
                  <Cake size={14} className="text-brand-300" />
                  {datos?.edad ? `${datos.edad} años` : 'Edad no registrada'}
                  {datos?.fecha_nacimiento && (
                    <span className="text-brand-100/40">
                      · {fechaCalendario(datos.fecha_nacimiento)}
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-2 truncate text-brand-100/70">
                  <Phone size={14} className="shrink-0 text-brand-300" />
                  {datos?.telefono_contacto || 'Sin teléfono'}
                </span>
                <span className="flex items-center gap-2 truncate text-brand-100/70">
                  <Mail size={14} className="shrink-0 text-brand-300" />
                  {datos?.email}
                </span>
                <span className="flex items-center gap-2 truncate text-brand-100/70">
                  <UserRound size={14} className="shrink-0 text-brand-300" />
                  {datos?.medico_tratante?.nombre || 'Sin médico tratante'}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {esMedico && datos?.conversacion && (
                <Link
                  to={`/medico/chat/${datos.conversacion.id}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/15"
                >
                  <MessageCircle size={14} />
                  Mensaje
                </Link>
              )}
              {esTratante && (
                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2">
                  <Share2 size={14} className="text-brand-200" />
                  <span className="text-[11px] font-bold text-brand-100/80">
                    Compartir historial
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={compartido}
                    aria-label="Compartir historial con otros médicos"
                    onClick={alternarHistorial}
                    disabled={actualizandoShare}
                    className={`relative h-6 w-11 rounded-full transition ${
                      compartido ? 'bg-brand-400' : 'bg-white/20'
                    } ${actualizandoShare ? 'opacity-60' : ''}`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        compartido ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1">
        {tabs.map((item) => {
          const activo = tab === item.clave;
          const conteo = conteos[item.clave];
          return (
            <button
              key={item.clave}
              type="button"
              onClick={() => setTab(item.clave)}
              className={`tab flex-1 justify-center px-3 py-2 text-xs sm:text-sm ${
                activo ? 'tab-activo' : ''
              }`}
            >
              {item.etiqueta}
              {conteo !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    activo ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-ink-400'
                  }`}
                >
                  {conteo}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tab === 'resumen' && (
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Próxima cita</p>
                <CalendarDays size={16} className="text-brand-500" />
              </div>
              {proximaCita ? (
                <>
                  <p className="mt-3 text-lg font-extrabold text-ink-900">
                    {fechaMedia(proximaCita.fecha_hora)}
                  </p>
                  <p className="text-sm font-semibold text-ink-500">
                    {hora(proximaCita.fecha_hora)} · {proximaCita.duracion_minutos} min
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-ink-500">
                      {proximaCita.motivo_consulta || 'Consulta cardiológica'}
                    </span>
                    <Badge {...configEstadoCita(proximaCita.estado)} />
                  </div>
                </>
              ) : (
                <p className="mt-4 text-sm text-ink-400">Sin citas próximas.</p>
              )}
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Tratamiento activo</p>
                <Pill size={16} className="text-emerald-600" />
              </div>
              {tratamientoActivo ? (
                <>
                  <p className="mt-3 line-clamp-2 text-sm font-extrabold leading-snug text-ink-900">
                    {tratamientoActivo.nombre_tratamiento}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">
                    {tratamientoActivo.descripcion || 'Sin descripción registrada.'}
                  </p>
                  <p className="mt-3 text-[11px] font-semibold text-emerald-700">
                    Desde {fechaCalendario(tratamientoActivo.fecha_inicio)}
                  </p>
                </>
              ) : (
                <p className="mt-4 text-sm text-ink-400">Sin tratamiento activo.</p>
              )}
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Último laboratorio</p>
                <FlaskConical size={16} className="text-coral-500" />
              </div>
              {ultimoLaboratorio ? (
                <>
                  <p className="mt-3 line-clamp-2 text-sm font-extrabold leading-snug text-ink-900">
                    {ultimoLaboratorio.examen?.nombre}
                  </p>
                  <p className="mt-1 text-xs text-ink-500">
                    {fechaMedia(ultimoLaboratorio.fecha)}
                  </p>
                  <p className="mt-3 text-[11px] font-semibold text-ink-500">
                    {ultimoLaboratorio.resultados.length} parámetro(s) ·{' '}
                    {ultimoLaboratorio.resultados.filter((r) => r.fuera_de_rango).length}{' '}
                    fuera de rango
                  </p>
                </>
              ) : (
                <p className="mt-4 text-sm text-ink-400">Sin resultados cargados.</p>
              )}
            </div>
          </div>

          {alertas.length > 0 && (
            <div className="rounded-2xl border border-coral-200 bg-coral-50/70 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-coral-100 text-coral-600">
                  <AlertTriangle size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-coral-600">
                    {alertas.length} valor(es) fuera de rango
                  </p>
                  <p className="mt-0.5 text-xs text-coral-600/75">
                    Revise los resultados antes de la próxima consulta.
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {alertas.slice(0, 4).map((alerta) => (
                      <div
                        key={alerta.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-ink-900">
                            {alerta.parametro?.nombre_parametro}
                          </p>
                          <p className="truncate text-[10px] text-ink-400">{alerta.examen}</p>
                        </div>
                        <span className="shrink-0 font-extrabold text-coral-600">
                          {alerta.valor} {alerta.parametro?.unidad}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('laboratorio')}
                  className="btn-secondary btn-sm hidden shrink-0 sm:inline-flex"
                >
                  Ver
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="text-sm font-extrabold text-ink-900">Documentos recientes</h2>
                  <p className="mt-0.5 text-[11px] text-ink-400">Recetas, órdenes y referencias</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('documentos')}
                  className="text-xs font-bold text-brand-700 hover:text-brand-900"
                >
                  Ver todos
                </button>
              </div>
              <div className="divide-y divide-slate-50">
                {documentos.slice(0, 3).map((documento) => (
                  <div key={documento.id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600">
                      <FileText size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-ink-900">
                        {documento.nombre_archivo}
                      </p>
                      <p className="text-[10px] text-ink-400">
                        {configTipoDocumento(documento.tipo).etiqueta} ·{' '}
                        {fechaMedia(documento.fecha)}
                      </p>
                    </div>
                  </div>
                ))}
                {documentos.length === 0 && (
                  <EmptyState
                    icono={FileText}
                    titulo="Sin documentos"
                    descripcion="Aún no se han cargado archivos en este expediente."
                    compacto
                  />
                )}
              </div>
            </section>

            <section className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="text-sm font-extrabold text-ink-900">Últimas citas</h2>
                  <p className="mt-0.5 text-[11px] text-ink-400">Historial reciente de atención</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('citas')}
                  className="text-xs font-bold text-brand-700 hover:text-brand-900"
                >
                  Ver todas
                </button>
              </div>
              <div className="divide-y divide-slate-50">
                {citas.slice(0, 3).map((cita) => (
                  <div key={cita.id} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="w-11 shrink-0 text-center">
                      <p className="text-[9px] font-bold uppercase text-ink-400">
                        {mesCortoYMD(fechaInput(cita.fecha_hora))}
                      </p>
                      <p className="text-lg font-extrabold leading-none text-ink-900">
                        {diaNumeroYMD(fechaInput(cita.fecha_hora))}
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-ink-900">
                        {cita.motivo_consulta || 'Consulta cardiológica'}
                      </p>
                      <p className="text-[10px] text-ink-400">
                        {hora(cita.fecha_hora)} · {cita.medico?.nombre}
                      </p>
                    </div>
                    <Badge {...configEstadoCita(cita.estado)} className="hidden sm:inline-flex" />
                  </div>
                ))}
                {citas.length === 0 && (
                  <EmptyState
                    icono={CalendarDays}
                    titulo="Sin citas registradas"
                    descripcion="Este paciente aún no tiene citas en la unidad."
                    compacto
                  />
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === 'ficha' && esMedico && (
        <section className="space-y-4">
          <FichaClinica pacienteId={id} />
        </section>
      )}

      {tab === 'historial' && esMedico && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-ink-900">Historial de estudios</h2>
              <p className="mt-0.5 text-xs text-ink-400">
                {estudiosHistorial.length} registro(s) · consultas, laboratorio e imagen
              </p>
            </div>
            <button
              type="button"
              onClick={abrirNuevoEstudio}
              className="btn-primary btn-sm"
            >
              <Plus size={14} />
              Nuevo estudio
            </button>
          </div>

          {cargandoHistorial && !historial ? (
            <div className="card p-5">
              <Cargando filas={3} />
            </div>
          ) : errorHistorial ? (
            <ErrorEstado error={errorHistorial} onReintentar={recargarHistorial} />
          ) : (
            <HistorialTimeline
              estudios={estudiosHistorial}
              editable
              onEditar={abrirEdicionEstudio}
            />
          )}

          <p className="rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
            <ClipboardList size={13} className="mr-1 inline -mt-0.5" />
            El historial reúne consultas, laboratorio e imagen. Use «Nuevo estudio» para
            registrar una consulta o cargar resultados con el formato definido en el catálogo.
          </p>
        </section>
      )}

      {tab === 'documentos' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-ink-900">Documentos clínicos</h2>
              <p className="mt-0.5 text-xs text-ink-400">
                {documentos.length} archivo(s) en el expediente
              </p>
            </div>
            {esMedico && (
              <button
                type="button"
                onClick={() => {
                  setDocForm({ ...DOC_INICIAL, fecha: hoyISO() });
                  setErrorAccion('');
                  setModalDoc(true);
                }}
                className="btn-primary btn-sm"
              >
                <Upload size={14} />
                Subir documento
              </button>
            )}
          </div>

          {documentos.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={FileText}
                titulo="Sin documentos cargados"
                descripcion="Los documentos clínicos del paciente aparecerán aquí."
              />
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {documentos.map((documento) => {
                const config = configTipoDocumento(documento.tipo);
                return (
                  <article key={documento.id} className="card card-hover p-4">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cream-100 text-brand-700">
                        <FileText size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-bold leading-snug text-ink-900">
                          {documento.nombre_archivo}
                        </p>
                        <p className="mt-1 text-[11px] text-ink-400">
                          {fechaMedia(documento.fecha)} · {documento.subido_por_nombre}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <Badge {...config} />
                          {documento.url ? (
                            <a
                              href={documento.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:text-brand-900"
                            >
                              <Download size={12} />
                              Abrir
                            </a>
                          ) : (
                            <span className="text-[10px] font-medium text-ink-400">
                              Archivo no adjunto en demo
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <p className="rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
            En producción los archivos se almacenan en Supabase Storage y se entregan con
            URLs firmadas de expiración corta. Nunca se exponen enlaces públicos.
          </p>
        </section>
      )}

      {tab === 'tratamientos' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-ink-900">Tratamientos</h2>
              <p className="mt-0.5 text-xs text-ink-400">
                {tratamientos.length} registro(s) en el expediente
              </p>
            </div>
            {esMedico && (
              <button
                type="button"
                onClick={() => {
                  setTratForm({ ...TRAT_INICIAL, fecha_inicio: hoyISO() });
                  setErrorAccion('');
                  setModalTrat(true);
                }}
                className="btn-primary btn-sm"
              >
                <Plus size={14} />
                Nuevo tratamiento
              </button>
            )}
          </div>

          {tratamientos.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={Pill}
                titulo="Sin tratamientos"
                descripcion="Registre el primer esquema de tratamiento del paciente."
              />
            </div>
          ) : (
            <div className="space-y-3">
              {tratamientos.map((tratamiento) => (
                <article key={tratamiento.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-ink-900">
                          {tratamiento.nombre_tratamiento}
                        </h3>
                        <Badge {...configEstadoTratamiento(tratamiento.estado)} />
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-ink-400">
                        Desde {fechaCalendario(tratamiento.fecha_inicio)}
                        {tratamiento.duracion_estimada_texto
                          ? ` · ${tratamiento.duracion_estimada_texto}`
                          : ''}{' '}
                        · {tratamiento.medico?.nombre}
                      </p>
                    </div>
                    {esMedico && tratamiento.estado === 'activo' && (
                      <button
                        type="button"
                        onClick={() => setFinalizar(tratamiento)}
                        className="btn-secondary btn-sm"
                      >
                        <CheckCircle2 size={14} />
                        Finalizar
                      </button>
                    )}
                  </div>

                  {tratamiento.descripcion && (
                    <p className="mt-3 text-sm leading-relaxed text-ink-700">
                      {tratamiento.descripcion}
                    </p>
                  )}

                  {tratamiento.recomendaciones_proxima_consulta && (
                    <div className="mt-3 rounded-xl bg-cream-50 px-3.5 py-3 ring-1 ring-slate-100">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                        Indicaciones para la próxima consulta
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-600">
                        {tratamiento.recomendaciones_proxima_consulta}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'laboratorio' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-ink-900">Laboratorio clínico</h2>
              <p className="mt-0.5 text-xs text-ink-400">
                {examenes.filter((examen) => examen.estado === 'pendiente').length} pendiente(s)
                · {examenes.length} examen(es) en total
              </p>
            </div>
            {(esMedico || esStaff) && (
              <button
                type="button"
                onClick={() => setModalExamen(true)}
                className="btn-primary btn-sm"
              >
                <FlaskConical size={14} />
                Solicitar examen
              </button>
            )}
          </div>

          {examenes.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={FlaskConical}
                titulo="Sin exámenes de laboratorio"
                descripcion="Solicite el primer examen para este paciente."
              />
            </div>
          ) : (
            <div className="space-y-3">
              {examenes.map((examen) => (
                <article key={examen.id} className="card overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-ink-900">
                          {examen.examen?.nombre}
                        </h3>
                        <Badge {...configEstadoExamen(examen.estado)} />
                      </div>
                      <p className="mt-1 text-[11px] text-ink-400">
                        {fechaMedia(examen.fecha)} · Solicitó {examen.solicitante?.nombre}
                      </p>
                    </div>
                    {examen.estado === 'pendiente' && (esMedico || esStaff) && (
                      <button
                        type="button"
                        onClick={() => setExamenCargar(examen)}
                        className="btn-primary btn-sm"
                      >
                        <Upload size={14} />
                        Cargar resultados
                      </button>
                    )}
                  </div>

                  {examen.resultados.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="tabla min-w-[540px]">
                        <thead>
                          <tr>
                            <th>Parámetro</th>
                            <th>Resultado</th>
                            <th>Unidad</th>
                            <th>Referencia</th>
                            <th>Estado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {examen.resultados.map((resultado) => (
                            <tr
                              key={resultado.id}
                              className={resultado.fuera_de_rango ? 'bg-coral-50/60' : ''}
                            >
                              <td className="text-sm font-semibold text-ink-900">
                                {resultado.parametro?.nombre_parametro}
                              </td>
                              <td
                                className={`text-sm font-extrabold ${
                                  resultado.fuera_de_rango ? 'text-coral-600' : 'text-ink-900'
                                }`}
                              >
                                {resultado.valor}
                              </td>
                              <td className="text-xs text-ink-500">
                                {resultado.parametro?.unidad || '—'}
                              </td>
                              <td className="text-xs text-ink-500">
                                {rangoReferencia(
                                  resultado.parametro?.rango_referencia_min,
                                  resultado.parametro?.rango_referencia_max
                                )}
                              </td>
                              <td>
                                {resultado.fuera_de_rango ? (
                                  <Badge
                                    etiqueta="Fuera de rango"
                                    clase="bg-coral-50 text-coral-600 ring-coral-200"
                                    punto="bg-coral-500"
                                  />
                                ) : (
                                  <Badge
                                    etiqueta="Normal"
                                    clase="bg-emerald-50 text-emerald-700 ring-emerald-200"
                                    punto="bg-emerald-500"
                                  />
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="px-5 py-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-amber-200 bg-amber-50/60 px-4 py-3">
                        <p className="text-xs font-semibold text-amber-800">
                          Examen pendiente de resultados.
                        </p>
                        {(esMedico || esStaff) && (
                          <button
                            type="button"
                            onClick={() => setExamenCargar(examen)}
                            className="text-[11px] font-bold text-brand-700 hover:text-brand-900"
                          >
                            Cargar ahora
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'citas' && (
        <section className="space-y-4">
          <div>
            <h2 className="text-sm font-extrabold text-ink-900">Historial de citas</h2>
            <p className="mt-0.5 text-xs text-ink-400">
              {citas.length} cita(s) registradas en la unidad
            </p>
          </div>

          {citas.length === 0 ? (
            <div className="card">
              <EmptyState
                icono={CalendarDays}
                titulo="Sin citas"
                descripcion="Este paciente aún no tiene citas registradas."
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {citas.map((cita) => {
                const config = configEstadoCita(cita.estado);
                const ymd = fechaInput(cita.fecha_hora);
                return (
                  <article key={cita.id} className="card flex items-center gap-3 p-3.5 sm:p-4">
                    <div className="w-14 shrink-0 rounded-xl bg-cream-100 py-2 text-center">
                      <p className="text-[9px] font-bold uppercase text-ink-400">
                        {diaSemanaYMD(ymd)}
                      </p>
                      <p className="text-xl font-extrabold leading-none text-ink-900">
                        {diaNumeroYMD(ymd)}
                      </p>
                      <p className="mt-0.5 text-[9px] font-bold uppercase text-ink-400">
                        {mesCortoYMD(ymd)}
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-extrabold text-ink-900">
                          {hora(cita.fecha_hora)}
                        </p>
                        <Badge {...config} />
                      </div>
                      <p className="mt-0.5 truncate text-xs font-medium text-ink-500">
                        {cita.motivo_consulta || 'Consulta cardiológica'}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-ink-400">
                        {cita.medico?.nombre} · {cita.sede?.nombre}
                      </p>
                    </div>
                    <ChevronRight size={16} className="shrink-0 text-slate-300" />
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      <Modal
        abierto={modalDoc}
        onCerrar={() => {
          if (guardando) return;
          setModalDoc(false);
          setDocForm(DOC_INICIAL);
          setArchivoDoc(null);
        }}
        titulo={archivosDisponibles ? 'Subir documento' : 'Registrar documento'}
        descripcion={`${
          archivosDisponibles ? 'Subir un archivo' : 'Registrar un documento'
        } en el expediente de ${datos?.nombre}.`}
      >
        <form onSubmit={subirDocumento} className="space-y-4">
          {archivosDisponibles && (
            <div>
              <label className="label" htmlFor="doc-archivo">
                Archivo
              </label>
              <input
                id="doc-archivo"
                type="file"
                className="input"
                onChange={(evento) => {
                  const seleccionado = evento.target.files?.[0] ?? null;
                  setArchivoDoc(seleccionado);
                  if (seleccionado) {
                    setDocForm((previo) => ({
                      ...previo,
                      nombre_archivo: seleccionado.name,
                    }));
                  }
                }}
                required={!archivoDoc}
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-400">
                Se guarda de forma privada y se descarga con un enlace firmado temporal.
                Tamaño máximo: {Math.round(maxBytesDoc / (1024 * 1024))} MB.
                {archivoDoc && (
                  <span className="mt-1 block font-semibold text-ink-500">
                    {archivoDoc.name} ·{' '}
                    {archivoDoc.size >= 1024 * 1024
                      ? `${(archivoDoc.size / (1024 * 1024)).toFixed(1)} MB`
                      : `${Math.max(1, Math.round(archivoDoc.size / 1024))} KB`}
                  </span>
                )}
              </p>
            </div>
          )}
          <div>
            <label className="label" htmlFor="doc-nombre">
              Nombre del archivo
            </label>
            <input
              id="doc-nombre"
              className="input"
              value={docForm.nombre_archivo}
              onChange={(evento) =>
                setDocForm((previo) => ({ ...previo, nombre_archivo: evento.target.value }))
              }
              placeholder="Ej. Ecocardiograma — Informe.pdf"
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="doc-tipo">
                Tipo
              </label>
              <select
                id="doc-tipo"
                className="input"
                value={docForm.tipo}
                onChange={(evento) =>
                  setDocForm((previo) => ({ ...previo, tipo: evento.target.value }))
                }
              >
                <option value="receta">Receta</option>
                <option value="orden_medica">Orden médica</option>
                <option value="referencia">Referencia</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="doc-fecha">
                Fecha
              </label>
              <input
                id="doc-fecha"
                type="date"
                className="input"
                value={docForm.fecha}
                onChange={(evento) =>
                  setDocForm((previo) => ({ ...previo, fecha: evento.target.value }))
                }
                required
              />
            </div>
          </div>
          {!archivosDisponibles && (
            <div>
              <label className="label" htmlFor="doc-url">
                Enlace del archivo (opcional)
              </label>
              <input
                id="doc-url"
                type="url"
                className="input"
                value={docForm.url}
                onChange={(evento) =>
                  setDocForm((previo) => ({ ...previo, url: evento.target.value }))
                }
                placeholder="https://…"
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-400">
                El almacenamiento de archivos no está configurado en este entorno. Se
                registrará el documento en el expediente con un enlace externo opcional.
              </p>
            </div>
          )}

          {errorAccion && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
              {errorAccion}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setModalDoc(false);
                setDocForm(DOC_INICIAL);
                setArchivoDoc(null);
              }}
              className="btn-secondary"
              disabled={guardando}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={guardando}>
              {guardando ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {guardando
                ? archivosDisponibles
                  ? 'Subiendo…'
                  : 'Guardando…'
                : archivosDisponibles
                  ? 'Subir documento'
                  : 'Registrar documento'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        abierto={modalTrat}
        onCerrar={() => {
          if (guardando) return;
          setModalTrat(false);
          setTratForm(TRAT_INICIAL);
        }}
        titulo="Nuevo tratamiento"
        descripcion={`Esquema de tratamiento para ${datos?.nombre}.`}
        ancho="max-w-xl"
      >
        <form onSubmit={crearTratamiento} className="space-y-4">
          <div>
            <label className="label" htmlFor="trat-nombre">
              Nombre del tratamiento
            </label>
            <input
              id="trat-nombre"
              className="input"
              value={tratForm.nombre_tratamiento}
              onChange={(evento) =>
                setTratForm((previo) => ({
                  ...previo,
                  nombre_tratamiento: evento.target.value,
                }))
              }
              placeholder="Ej. Control de hipertensión arterial"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="trat-descripcion">
              Medicamentos e indicaciones
            </label>
            <textarea
              id="trat-descripcion"
              className="input min-h-24 resize-y"
              value={tratForm.descripcion}
              onChange={(evento) =>
                setTratForm((previo) => ({ ...previo, descripcion: evento.target.value }))
              }
              placeholder="Dosis, frecuencia y recomendaciones generales…"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="trat-inicio">
                Inicio
              </label>
              <input
                id="trat-inicio"
                type="date"
                className="input"
                value={tratForm.fecha_inicio}
                onChange={(evento) =>
                  setTratForm((previo) => ({ ...previo, fecha_inicio: evento.target.value }))
                }
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="trat-duracion">
                Duración
              </label>
              <input
                id="trat-duracion"
                className="input"
                value={tratForm.duracion_estimada_texto}
                onChange={(evento) =>
                  setTratForm((previo) => ({
                    ...previo,
                    duracion_estimada_texto: evento.target.value,
                  }))
                }
                placeholder="Ej. 3 meses"
              />
            </div>
            <div>
              <label className="label" htmlFor="trat-estado">
                Estado
              </label>
              <select
                id="trat-estado"
                className="input"
                value={tratForm.estado}
                onChange={(evento) =>
                  setTratForm((previo) => ({ ...previo, estado: evento.target.value }))
                }
              >
                <option value="activo">Activo</option>
                <option value="suspendido">Suspendido</option>
                <option value="finalizado">Finalizado</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="trat-recomendaciones">
              Recomendaciones para la próxima consulta
            </label>
            <textarea
              id="trat-recomendaciones"
              className="input min-h-20 resize-y"
              value={tratForm.recomendaciones_proxima_consulta}
              onChange={(evento) =>
                setTratForm((previo) => ({
                  ...previo,
                  recomendaciones_proxima_consulta: evento.target.value,
                }))
              }
              placeholder="Estudios a traer, signos de alarma, metas…"
            />
          </div>

          {errorAccion && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
              {errorAccion}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setModalTrat(false)}
              className="btn-secondary"
              disabled={guardando}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={guardando}>
              {guardando ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              {guardando ? 'Guardando…' : 'Crear tratamiento'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        abierto={Boolean(examenCargar)}
        onCerrar={() => setExamenCargar(null)}
        titulo="Cargar resultados"
        descripcion={
          examenCargar
            ? `${examenCargar.examen?.nombre} · ${datos?.nombre}`
            : ''
        }
        ancho="max-w-2xl"
      >
        {examenCargar && (
          <FormularioResultados
            examen={examenCargar}
            onCancelar={() => setExamenCargar(null)}
            onGuardado={() => {
              setExamenCargar(null);
              recargar(true);
            }}
          />
        )}
      </Modal>

      <Modal
        abierto={modalExamen}
        onCerrar={() => setModalExamen(false)}
        titulo="Solicitar examen de laboratorio"
        descripcion={`Seleccione el perfil o examen para ${datos?.nombre}.`}
      >
        {datos && (
          <SolicitarExamen
            pacienteId={datos.id}
            pacienteNombre={datos.nombre}
            onCancelar={() => setModalExamen(false)}
            onCreado={() => {
              setModalExamen(false);
              recargar(true);
            }}
          />
        )}
      </Modal>

      <Modal
        abierto={Boolean(finalizar)}
        onCerrar={() => {
          if (!guardando) setFinalizar(null);
        }}
        titulo="Finalizar tratamiento"
        descripcion={`El tratamiento "${finalizar?.nombre_tratamiento}" pasará a estado finalizado y se conservará en el historial.`}
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setFinalizar(null)}
            className="btn-secondary"
            disabled={guardando}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmarFinalizar}
            className="btn-primary"
            disabled={guardando}
          >
            {guardando ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
            {guardando ? 'Finalizando…' : 'Sí, finalizar'}
          </button>
        </div>
      </Modal>

      <Modal
        abierto={modalEstudio}
        onCerrar={cerrarModalEstudio}
        titulo={estudioEditar ? 'Editar estudio' : 'Nuevo estudio'}
        descripcion={
          estudioEditar
            ? `${
                estudioEditar.tipo?.nombre ??
                estudioEditar.examen?.nombre ??
                'Estudio'
              } · ${datos?.nombre}`
            : `Registre una consulta, estudio de laboratorio o imagen para ${datos?.nombre}.`
        }
        ancho="max-w-2xl"
      >
        {estudioEditar ? (
          tipoSeleccionado ? (
            <FormularioEstudioDinamico
              tipo={tipoSeleccionado}
              pacienteId={datos?.id}
              estudio={estudioEditar}
              onGuardado={alGuardarEstudio}
              onCancelar={cerrarModalEstudio}
            />
          ) : (
            <Cargando filas={4} />
          )
        ) : (
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="estudio-tipo">
                Tipo de estudio
              </label>
              <select
                id="estudio-tipo"
                className="input"
                value={tipoEstudioId}
                onChange={(evento) => setTipoEstudioId(evento.target.value)}
              >
                <option value="">Seleccione el tipo de estudio…</option>
                {tiposActivos.map((tipo) => (
                  <option key={tipo.id} value={tipo.id}>
                    {tipo.nombre}
                  </option>
                ))}
              </select>
              {tiposEstudio && tiposActivos.length === 0 && (
                <p className="mt-1.5 text-[11px] text-ink-400">
                  No hay tipos activos. Cree uno desde el catálogo de estudios.
                </p>
              )}
            </div>

            {tipoSeleccionado ? (
              <FormularioEstudioDinamico
                key={tipoSeleccionado.id}
                tipo={tipoSeleccionado}
                pacienteId={datos?.id}
                onGuardado={alGuardarEstudio}
                onCancelar={cerrarModalEstudio}
              />
            ) : (
              <p className="rounded-xl bg-cream-100 px-4 py-3 text-sm text-ink-500">
                Seleccione un tipo para cargar el formulario con sus campos. Los tipos de
                consulta nacen ocultos al paciente; laboratorio e imagen suelen ser visibles.
              </p>
            )}
          </div>
        )}
      </Modal>

    </div>
  );
}
