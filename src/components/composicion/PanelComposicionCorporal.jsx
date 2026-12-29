import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  CalendarDays,
  Download,
  FileText,
  Flame,
  Info,
  Loader2,
  Pencil,
  Percent,
  Plus,
  Scale,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import EmptyState from '../EmptyState.jsx';
import GraficoTendencia from '../GraficoTendencia.jsx';
import Modal from '../Modal.jsx';
import { ErrorEstado } from '../Cargando.jsx';
import FormularioComposicion from './FormularioComposicion.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api, apiArchivo } from '../../services/api.js';
import { descargarPdfComposicion } from '../../utils/descargarPdf.js';
import {
  fechaCalendario,
  fechaInput,
  fechaMedia,
} from '../../utils/formato.js';
import {
  CAMPOS_COMPOSICION,
  CLAVES_DESTACADAS,
  GRUPOS_COMPOSICION,
  TENDENCIAS_COMPOSICION,
  campoComposicion,
  campoFueraDeRango,
  diferenciaComposicion,
  formatearValorComposicion,
  grupoTieneDatosComposicion,
  rangoTextoComposicion,
  referenciaEscalaComposicion,
} from '../../data/composicionCorporal.js';

const METRICAS_DESTACADAS = [
  { clave: 'peso_kg', icono: Scale },
  { clave: 'imc', icono: Activity },
  { clave: 'grasa_corporal_pct', icono: Percent },
  { clave: 'edad_metabolica_anios', icono: Flame },
];

const PERIODOS_TENDENCIA = [
  { clave: 'todo', etiqueta: 'Todo' },
  { clave: '3', etiqueta: '3 meses' },
  { clave: '6', etiqueta: '6 meses' },
  { clave: '12', etiqueta: '12 meses' },
];

const PARES_VALORACION_NUTRICIONAL = [
  ['agua_corporal', 'Agua corporal'],
  ['proteina', 'Proteína'],
  ['masa_grasa', 'Masa grasa corporal'],
  ['masa_osea', 'Masa ósea'],
];

const PARES_FUERZA_CORPORAL = [
  ['superior', 'Superior'],
  ['inferior', 'Inferior'],
  ['musculo', 'Músculo'],
];

function listarValoracionesEscala(objeto, pares) {
  if (!objeto || typeof objeto !== 'object' || Array.isArray(objeto)) return [];
  return pares
    .map(([clave, etiqueta]) => ({ clave, etiqueta, estado: objeto[clave] }))
    .filter(
      (item) =>
        item.estado !== null &&
        item.estado !== undefined &&
        String(item.estado).trim() !== ''
    );
}

function tieneReferencia(campo) {
  return (
    (campo?.refMin !== null && campo?.refMin !== undefined) ||
    (campo?.refMax !== null && campo?.refMax !== undefined)
  );
}

function TarjetaDestacada({ metrica, medicion, anterior, mostrarComparacion = true }) {
  const campo = campoComposicion(metrica.clave);
  const Icono = metrica.icono;
  const valor = medicion?.[metrica.clave] ?? null;
  const fuera = campoFueraDeRango(campo, valor);
  const referencia = tieneReferencia(campo);
  const dif = diferenciaComposicion(campo, valor, anterior?.[metrica.clave]);

  let pie;
  if (fuera) {
    pie = (
      <span className="font-medium text-alerta-clinica">
        Fuera de rango · ref. {rangoTextoComposicion(campo)} {campo.unidad}
      </span>
    );
  } else if (!mostrarComparacion) {
    pie = referencia ? 'Dentro del rango de referencia' : 'Última medición registrada';
  } else if (dif && dif.direccion !== 'igual') {
    pie = (
      <>
        <span aria-hidden="true">{dif.direccion === 'sube' ? '▲' : '▼'}</span> {dif.texto}{' '}
        vs. toma anterior
      </>
    );
  } else if (dif && dif.direccion === 'igual') {
    pie = 'Sin cambios vs. toma anterior';
  } else if (referencia) {
    pie = 'Dentro del rango de referencia';
  } else {
    pie = anterior ? 'Sin dato en la toma anterior' : 'Sin medición anterior para comparar';
  }

  return (
    <article
      className={`card border-l-4 p-4 sm:p-5 ${
        fuera ? 'border-l-alerta-clinica' : 'border-l-cat-biometria'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-semibold text-tinta/65">
          <span
            className={`grid h-8 w-8 place-items-center rounded-lg ring-1 ring-inset ${
              fuera
                ? 'bg-alerta-clinica/10 text-alerta-clinica ring-alerta-clinica/20'
                : 'bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/20'
            }`}
          >
            <Icono size={15} />
          </span>
          {campo.etiqueta}
        </span>
        {referencia && (
          <span className="dato-clinico text-[10px] text-tinta/40">
            Ref. {rangoTextoComposicion(campo)}
          </span>
        )}
      </div>

      <p className="mt-4 flex flex-wrap items-baseline gap-1.5">
        <span
          className={`dato-clinico text-3xl font-medium ${
            fuera ? 'text-alerta-clinica' : 'text-tinta'
          }`}
        >
          {formatearValorComposicion(campo, valor)}
        </span>
        {valor !== null && valor !== undefined && campo.unidad && (
          <span className="text-xs font-medium text-tinta/45">{campo.unidad}</span>
        )}
        {fuera && (
          <span
            className="text-sm font-medium text-alerta-clinica"
            aria-label="Fuera de rango"
            title="Fuera de rango"
          >
            ⚠
          </span>
        )}
      </p>

      <p
        className={`mt-1.5 text-[11px] leading-snug ${
          fuera ? '' : 'text-tinta/50'
        }`}
      >
        {pie}
      </p>
    </article>
  );
}

function CeldaHistorial({ clave, valor, medicion }) {
  const campo = campoComposicion(clave);
  const fuera =
    campoFueraDeRango(campo, valor) ||
    (Array.isArray(medicion?.fuera_de_rango) && medicion.fuera_de_rango.includes(clave));
  return (
    <span
      className={`dato-clinico text-xs font-medium ${
        fuera ? 'text-alerta-clinica' : 'text-tinta'
      }`}
    >
      {formatearValorComposicion(campo, valor)}
      {fuera && (
        <span className="ml-1" aria-label="Fuera de rango" title="Fuera de rango">
          ⚠
        </span>
      )}
    </span>
  );
}

export default function PanelComposicionCorporal({
  modo = 'paciente',
  pacienteId = null,
  pacienteNombre = '',
  onCambio,
}) {
  const esMedico = modo === 'medico';
  const ruta = esMedico
    ? pacienteId
      ? `/composicion-corporal?paciente_id=${encodeURIComponent(pacienteId)}`
      : null
    : '/composicion-corporal';
  const { datos, cargando, error, recargar } = useFetch(ruta, {
    activo: esMedico ? Boolean(pacienteId) : true,
  });
  const { notificar } = useToast();

  const [seleccionadaId, setSeleccionadaId] = useState(null);
  const [modalFormulario, setModalFormulario] = useState(false);
  const [medicionEditar, setMedicionEditar] = useState(null);
  const [medicionEliminar, setMedicionEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');
  const [modalImportar, setModalImportar] = useState(false);
  const [archivoImportar, setArchivoImportar] = useState(null);
  const [errorImportar, setErrorImportar] = useState('');
  const [importando, setImportando] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [errorDescarga, setErrorDescarga] = useState('');
  const [periodo, setPeriodo] = useState('todo');
  const archivoRef = useRef(null);

  const lista = useMemo(() => {
    const copia = Array.isArray(datos) ? datos.slice() : [];
    copia.sort(
      (a, b) =>
        String(fechaInput(b.fecha)).localeCompare(String(fechaInput(a.fecha))) ||
        new Date(b.created_at ?? 0) - new Date(a.created_at ?? 0)
    );
    return copia;
  }, [datos]);

  useEffect(() => {
    setSeleccionadaId(null);
  }, [pacienteId]);

  useEffect(() => {
    if (!lista.length) {
      if (seleccionadaId !== null) setSeleccionadaId(null);
      return;
    }
    if (!seleccionadaId || !lista.some((m) => m.id === seleccionadaId)) {
      setSeleccionadaId(lista[0].id);
    }
  }, [lista, seleccionadaId]);

  const indiceSeleccionada = Math.max(
    0,
    lista.findIndex((m) => m.id === seleccionadaId)
  );
  const seleccionada = lista[indiceSeleccionada] ?? null;
  const anterior = seleccionada
    ? (lista[indiceSeleccionada + 1] ?? null)
    : null;
  const esUltima = Boolean(seleccionada && lista[0]?.id === seleccionada.id);

  const series = useMemo(() => {
    const ordenadas = lista
      .slice()
      .sort((a, b) =>
        String(fechaInput(a.fecha)).localeCompare(String(fechaInput(b.fecha)))
      );
    let desde = null;
    if (periodo !== 'todo') {
      const limite = new Date();
      limite.setMonth(limite.getMonth() - Number(periodo));
      desde = fechaInput(limite);
    }
    const enPeriodo = desde
      ? ordenadas.filter((m) => (fechaInput(m.fecha) || '') >= desde)
      : ordenadas;
    const mapa = {};
    for (const tendencia of TENDENCIAS_COMPOSICION) {
      mapa[tendencia.clave] = enPeriodo
        .filter(
          (m) =>
            m[tendencia.clave] !== null &&
            m[tendencia.clave] !== undefined &&
            Number.isFinite(Number(m[tendencia.clave]))
        )
        .map((m) => ({
          fecha: fechaInput(m.fecha) || m.fecha,
          valor: m[tendencia.clave],
        }));
    }
    return mapa;
  }, [lista, periodo]);

  const tendenciasConDatos = useMemo(
    () => TENDENCIAS_COMPOSICION.filter((tendencia) => (series[tendencia.clave] ?? []).length > 0),
    [series]
  );

  const valoracionNutricional = listarValoracionesEscala(
    seleccionada?.evaluaciones_escala?.evaluacion_nutricional,
    PARES_VALORACION_NUTRICIONAL
  );
  const valoracionFuerza = listarValoracionesEscala(
    seleccionada?.evaluaciones_escala?.fuerza_corporal,
    PARES_FUERZA_CORPORAL
  );
  const bloquesValoracion = [
    { titulo: 'Evaluación nutricional', items: valoracionNutricional },
    { titulo: 'Fuerza corporal', items: valoracionFuerza },
  ].filter((bloque) => bloque.items.length > 0);

  const descargarPdf = async (medicion) => {
    if (!medicion || descargando) return;
    setDescargando(true);
    setErrorDescarga('');
    try {
      await descargarPdfComposicion(medicion);
    } catch (err) {
      setErrorDescarga(err?.message || 'No se pudo descargar el informe PDF.');
    } finally {
      setDescargando(false);
    }
  };

  const abrirNuevo = () => {
    setMedicionEditar(null);
    setModalFormulario(true);
  };

  const abrirEditar = (medicion) => {
    setMedicionEditar(medicion);
    setModalFormulario(true);
  };

  const cerrarFormulario = () => {
    setModalFormulario(false);
    setMedicionEditar(null);
  };

  const alGuardar = async (medicion) => {
    const eraEdicion = Boolean(medicionEditar);
    setModalFormulario(false);
    setMedicionEditar(null);
    notificar(
      eraEdicion
        ? 'Medición de composición corporal actualizada.'
        : 'Medición de composición corporal registrada.'
    );
    const actualizadas = await recargar(true);
    if (
      medicion?.id &&
      Array.isArray(actualizadas) &&
      actualizadas.some((item) => item.id === medicion.id)
    ) {
      setSeleccionadaId(medicion.id);
    }
    onCambio?.(medicion);
  };

  const confirmarEliminar = async () => {
    if (!medicionEliminar || eliminando) return;
    setEliminando(true);
    setErrorEliminar('');
    try {
      await api(`/composicion-corporal/${medicionEliminar.id}`, {
        method: 'DELETE',
      });
      const restantes = lista.filter((m) => m.id !== medicionEliminar.id);
      setSeleccionadaId(restantes[0]?.id ?? null);
      setMedicionEliminar(null);
      notificar('Medición eliminada.');
      await recargar(true);
      onCambio?.();
    } catch (err) {
      setErrorEliminar(err?.message || 'No se pudo eliminar la medición.');
    } finally {
      setEliminando(false);
    }
  };

  const abrirImportar = () => {
    setArchivoImportar(null);
    setErrorImportar('');
    setModalImportar(true);
  };

  const cerrarImportar = () => {
    setModalImportar(false);
    setArchivoImportar(null);
    setErrorImportar('');
    if (archivoRef.current) archivoRef.current.value = '';
  };

  const alSeleccionarArchivo = (evento) => {
    const archivo = evento.target.files?.[0] ?? null;
    if (!archivo) {
      setArchivoImportar(null);
      return;
    }
    const esPdf =
      archivo.type === 'application/pdf' || /\.pdf$/i.test(archivo.name);
    if (!esPdf) {
      setArchivoImportar(null);
      setErrorImportar('Selecciona un archivo en formato PDF.');
      if (archivoRef.current) archivoRef.current.value = '';
      return;
    }
    if (archivo.size > 10 * 1024 * 1024) {
      setArchivoImportar(null);
      setErrorImportar('El archivo PDF no debe superar 10 MB.');
      if (archivoRef.current) archivoRef.current.value = '';
      return;
    }
    setErrorImportar('');
    setArchivoImportar(archivo);
  };

  const importarArchivo = async () => {
    if (!archivoImportar || importando) return;
    if (!pacienteId) {
      setErrorImportar('Selecciona un paciente antes de importar el PDF.');
      return;
    }
    setImportando(true);
    setErrorImportar('');
    try {
      const medicion = await apiArchivo(
        `/composicion-corporal/importar-pdf?paciente_id=${encodeURIComponent(pacienteId)}`,
        { body: archivoImportar, tipoContenido: 'application/pdf' }
      );
      const nombreArchivo = archivoImportar.name;
      cerrarImportar();
      notificar(`Informe “${nombreArchivo}” importado correctamente.`);
      const actualizadas = await recargar(true);
      if (
        medicion?.id &&
        Array.isArray(actualizadas) &&
        actualizadas.some((item) => item.id === medicion.id)
      ) {
        setSeleccionadaId(medicion.id);
      }
      onCambio?.(medicion);
    } catch (err) {
      setErrorImportar(err?.message || 'No se pudo importar el PDF.');
    } finally {
      setImportando(false);
    }
  };

  const importarManualmente = () => {
    cerrarImportar();
    abrirNuevo();
  };

  if (cargando && !datos) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-32 w-full rounded-2xl" />
        <div className="flex flex-wrap gap-2">
          <div className="skeleton h-8 w-32 rounded-full" />
          <div className="skeleton h-8 w-32 rounded-full" />
          <div className="skeleton h-8 w-32 rounded-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, indice) => (
            <div key={indice} className="skeleton h-36 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="skeleton h-64 rounded-2xl" />
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error && !datos) {
    return <ErrorEstado error={error} onReintentar={recargar} />;
  }

  const Titulo = esMedico ? 'h2' : 'h1';
  const hayDatos = lista.length > 0 && seleccionada;

  return (
    <div className="space-y-5">
      <header className="card overflow-hidden border-l-4 border-l-cat-biometria p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <span className="chip bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/20">
              <Activity size={12} />
              Biometría
            </span>
            <Titulo className="mt-2 text-2xl font-bold tracking-tight text-tinta">
              Peso y composición corporal
            </Titulo>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-tinta/60">
              {esMedico
                ? 'Mediciones de bioimpedancia del paciente. Registra, importa desde PDF, edita o descarga cada informe.'
                : 'Consulta tu última medición de peso y composición corporal. Puedes descargar el informe en PDF.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {esMedico && (
              <button
                type="button"
                onClick={abrirImportar}
                className="btn-secondary btn-sm"
              >
                <Upload size={14} />
                Importar desde PDF
              </button>
            )}
            {esMedico && (
              <button
                type="button"
                onClick={abrirNuevo}
                className="btn-primary btn-sm"
              >
                <Plus size={14} />
                Registrar medición
              </button>
            )}
            {seleccionada && (
              <button
                type="button"
                onClick={() => descargarPdf(seleccionada)}
                className={`${esMedico ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                disabled={descargando}
              >
                {descargando ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}
                {descargando ? 'Generando…' : 'Descargar PDF'}
              </button>
            )}
          </div>
        </div>
      </header>

      {errorDescarga && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-alerta-clinica/25 bg-alerta-clinica/5 px-4 py-3 text-xs font-medium text-alerta-clinica"
        >
          <span aria-hidden="true" className="text-sm leading-none">
            ⚠
          </span>
          <span>{errorDescarga}</span>
        </div>
      )}

      {!hayDatos ? (
        <div className="card">
          <EmptyState
            icono={Scale}
            titulo={
              esMedico
                ? 'Sin mediciones de composición corporal'
                : 'Sin mediciones registradas'
            }
            descripcion={
              esMedico
                ? 'Registra la primera medición de bioimpedancia para este paciente o importa el informe PDF de la báscula.'
                : 'Aún no tienes una medición registrada. Pregúntale a tu médico en tu próxima consulta.'
            }
            accion={
              esMedico ? (
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={abrirNuevo} className="btn-primary btn-sm">
                    <Plus size={14} />
                    Registrar medición
                  </button>
                  <button type="button" onClick={abrirImportar} className="btn-secondary btn-sm">
                    <Upload size={14} />
                    Importar desde PDF
                  </button>
                </div>
              ) : undefined
            }
          />
        </div>
      ) : (
        <>
          {esMedico && lista.length > 1 && (
            <section className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-tinta/50">
                <CalendarDays size={13} className="text-cat-biometria" />
                Mediciones
              </span>
              <div className="flex flex-wrap gap-1.5">
                {lista.map((medicion) => {
                  const activo = medicion.id === seleccionada.id;
                  return (
                    <button
                      key={medicion.id}
                      type="button"
                      onClick={() => setSeleccionadaId(medicion.id)}
                      aria-pressed={activo}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset transition ${
                        activo
                          ? 'bg-cat-biometria text-white ring-cat-biometria'
                          : 'bg-white text-tinta/65 ring-linea hover:text-tinta hover:ring-cat-biometria/40'
                      }`}
                    >
                      <span className="dato-clinico">{fechaMedia(fechaInput(medicion.fecha))}</span>
                      {medicion.id === lista[0]?.id && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                            activo ? 'bg-white/20 text-white' : 'bg-cat-biometria-bg text-cat-biometria'
                          }`}
                        >
                          Última
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cat-biometria-bg text-cat-biometria ring-1 ring-inset ring-cat-biometria/20">
                <CalendarDays size={18} />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-tinta">
                    {fechaCalendario(fechaInput(seleccionada.fecha))}
                  </p>
                  {esUltima && (
                    <span className="chip bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/20">
                      Última toma
                    </span>
                  )}
                  {seleccionada.origen === 'importacion_pdf' && (
                    <span className="chip bg-cat-otro-bg text-cat-otro ring-cat-otro/20">
                      Importada desde PDF
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-tinta/55">
                  {seleccionada.registrado_por_nombre
                    ? `Registró: ${seleccionada.registrado_por_nombre}`
                    : 'Registro clínico'}
                </p>
              </div>
            </div>
            {esMedico && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => abrirEditar(seleccionada)}
                  className="btn-secondary btn-sm"
                >
                  <Pencil size={13} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorEliminar('');
                    setMedicionEliminar(seleccionada);
                  }}
                  className="btn-danger btn-sm"
                >
                  <Trash2 size={13} />
                  Eliminar
                </button>
              </div>
            )}
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {METRICAS_DESTACADAS.filter((metrica) =>
              CLAVES_DESTACADAS.includes(metrica.clave)
            ).map((metrica) => (
              <TarjetaDestacada
                key={metrica.clave}
                metrica={metrica}
                medicion={seleccionada}
                anterior={anterior}
                mostrarComparacion={esMedico}
              />
            ))}
          </section>

          {seleccionada.notas && (
            <section className="card border-l-2 border-l-cat-biometria p-4 sm:p-5">
              <p className="eyebrow text-cat-biometria">Notas clínicas</p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-tinta/75">
                {seleccionada.notas}
              </p>
            </section>
          )}

          {bloquesValoracion.length > 0 && (
            <section className="card p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-cat-biometria" />
                <h3 className="text-sm font-semibold text-tinta">Valoraciones de la escala</h3>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {bloquesValoracion.map((bloque) => (
                  <div
                    key={bloque.titulo}
                    className="rounded-xl border border-linea/70 bg-papel/40 p-3"
                  >
                    <p className="eyebrow text-tinta/45">{bloque.titulo}</p>
                    <dl className="mt-2 divide-y divide-linea/50">
                      {bloque.items.map((item) => (
                        <div
                          key={item.clave}
                          className="flex items-center justify-between gap-3 py-1.5"
                        >
                          <dt className="text-xs text-tinta/65">{item.etiqueta}</dt>
                          <dd className="text-xs font-medium text-tinta/75">
                            {String(item.estado)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-cat-biometria" />
                <h3 className="text-sm font-semibold text-tinta">
                  {esMedico ? 'Todas las mediciones' : 'Resultados de tu última medición'}
                </h3>
                <span className="text-[11px] text-tinta/45">
                  {fechaMedia(fechaInput(seleccionada.fecha))}
                </span>
              </div>
              <span className="text-[11px] text-tinta/45">
                {CAMPOS_COMPOSICION.length} valores · {GRUPOS_COMPOSICION.length} grupos
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {GRUPOS_COMPOSICION.map((grupo) => {
                const camposGrupo = CAMPOS_COMPOSICION.filter(
                  (campo) => campo.grupo === grupo.clave
                );
                const conDatos = grupoTieneDatosComposicion(seleccionada, grupo.clave);
                if (grupo.avanzado && !conDatos) {
                  return (
                    <article
                      key={grupo.clave}
                      className="card border-l-2 border-l-cat-biometria/40 p-4 sm:p-5"
                    >
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-cat-biometria/70">
                        {grupo.titulo}
                      </h4>
                      <p className="mt-2 text-xs text-tinta/45">
                        Sin datos registrados en esta medición.
                      </p>
                    </article>
                  );
                }
                const camposVisibles = grupo.avanzado
                  ? camposGrupo.filter((campo) => {
                      const valor = seleccionada[campo.clave];
                      return (
                        valor !== null &&
                        valor !== undefined &&
                        String(valor).trim() !== ''
                      );
                    })
                  : camposGrupo;
                const camposFila = camposVisibles.filter((campo) => !campo.bloque);
                const camposBloque = camposVisibles.filter(
                  (campo) =>
                    campo.bloque &&
                    seleccionada[campo.clave] !== null &&
                    seleccionada[campo.clave] !== undefined &&
                    String(seleccionada[campo.clave]).trim() !== ''
                );
                return (
                  <article
                    key={grupo.clave}
                    className="card border-l-2 border-l-cat-biometria p-4 sm:p-5"
                  >
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-cat-biometria">
                      {grupo.titulo}
                    </h4>
                    <dl className="mt-2 divide-y divide-linea/50">
                      {camposFila.map((campo) => {
                        const valor = seleccionada[campo.clave] ?? null;
                        const fuera = campoFueraDeRango(campo, valor);
                        const referencia = tieneReferencia(campo);
                        const escala = referenciaEscalaComposicion(seleccionada, campo);
                        return (
                          <div
                            key={campo.clave}
                            className={`flex items-baseline justify-between gap-3 py-2 ${
                              fuera ? '-mx-2 rounded-lg bg-alerta-clinica/5 px-2' : ''
                            }`}
                          >
                            <dt className="min-w-0">
                              <span className="text-xs font-medium text-tinta/70">
                                {campo.etiqueta}
                              </span>
                              {referencia && (
                                <span className="dato-clinico mt-0.5 block text-[10px] text-tinta/40">
                                  Ref. {rangoTextoComposicion(campo)} {campo.unidad}
                                </span>
                              )}
                              {escala && (
                                <span className="dato-clinico mt-0.5 block text-[10px] text-tinta/40">
                                  Escala: {escala}
                                </span>
                              )}
                            </dt>
                            <dd className="flex shrink-0 items-baseline gap-1.5 text-right">
                              <span
                                className={`dato-clinico text-sm font-medium ${
                                  valor === null || valor === undefined || valor === ''
                                    ? 'text-tinta/35'
                                    : fuera
                                      ? 'text-alerta-clinica'
                                      : 'text-tinta'
                                }`}
                              >
                                {formatearValorComposicion(campo, valor)}
                              </span>
                              {valor !== null &&
                                valor !== undefined &&
                                valor !== '' &&
                                campo.unidad && (
                                  <span className="text-[10px] font-medium text-tinta/45">
                                    {campo.unidad}
                                  </span>
                                )}
                              {fuera && (
                                <span
                                  className="text-xs font-medium text-alerta-clinica"
                                  aria-label="Fuera de rango"
                                  title="Fuera de rango"
                                >
                                  ⚠
                                </span>
                              )}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                    {camposBloque.map((campo) => (
                      <div key={campo.clave} className="mt-3 rounded-xl bg-papel/70 p-3">
                        <p className="eyebrow text-cat-biometria">{campo.etiqueta}</p>
                        <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-tinta/75">
                          {String(seleccionada[campo.clave])}
                        </p>
                      </div>
                    ))}
                  </article>
                );
              })}
            </div>
            <p className="text-[11px] leading-relaxed text-tinta/45">
              Los rangos de referencia fijos aplican al IMC (18,5 – 24,9), la grasa visceral (1 – 9)
              y el agua corporal total (50 – 65 %). Los rangos y valoraciones de la escala se
              muestran como información del equipo y no como alerta clínica.
            </p>
          </section>

          {esMedico && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-cat-biometria" />
                <h3 className="text-sm font-semibold text-tinta">Tendencias en el tiempo</h3>
              </div>
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Periodo de las tendencias"
              >
                {PERIODOS_TENDENCIA.map((opcion) => {
                  const activo = periodo === opcion.clave;
                  return (
                    <button
                      key={opcion.clave}
                      type="button"
                      onClick={() => setPeriodo(opcion.clave)}
                      aria-pressed={activo}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-inset transition ${
                        activo
                          ? 'bg-cat-biometria text-white ring-cat-biometria'
                          : 'bg-white text-tinta/60 ring-linea hover:text-tinta hover:ring-cat-biometria/40'
                      }`}
                    >
                      {opcion.etiqueta}
                    </button>
                  );
                })}
              </div>
            </div>
            {tendenciasConDatos.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {tendenciasConDatos.map((tendencia) => (
                  <GraficoTendencia
                    key={tendencia.clave}
                    titulo={tendencia.titulo}
                    unidad={tendencia.unidad}
                    datos={series[tendencia.clave] ?? []}
                  />
                ))}
              </div>
            ) : (
              <p className="card p-4 text-xs text-tinta/50">
                No hay valores para graficar en el periodo seleccionado.
              </p>
            )}
          </section>
          )}

          {esMedico && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="text-cat-biometria" />
                <h3 className="text-sm font-semibold text-tinta">Historial de mediciones</h3>
              </div>
              <span className="text-[11px] text-tinta/45">
                {lista.length} medición{lista.length === 1 ? '' : 'es'} registrada
                {lista.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="tabla min-w-[720px]">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th className="text-right">Peso (kg)</th>
                      <th className="text-right">IMC</th>
                      <th className="text-right">Grasa (%)</th>
                      <th className="text-right">M. muscular (kg)</th>
                      <th className="text-right">Agua (%)</th>
                      <th className="text-right">G. visceral</th>
                      {esMedico && <th className="text-right">Acciones</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((medicion) => {
                      const activa = medicion.id === seleccionada.id;
                      return (
                        <tr
                          key={medicion.id}
                          className={activa ? 'bg-cat-biometria-bg/50' : ''}
                        >
                          <td>
                            <button
                              type="button"
                              onClick={() => setSeleccionadaId(medicion.id)}
                              className={`text-left text-xs font-semibold transition hover:text-cat-biometria ${
                                activa ? 'text-cat-biometria' : 'text-tinta'
                              }`}
                              aria-pressed={activa}
                            >
                              <span className="dato-clinico">
                                {fechaMedia(fechaInput(medicion.fecha))}
                              </span>
                              {medicion.id === lista[0]?.id && (
                                <span className="ml-1.5 rounded-full bg-cat-biometria-bg px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-cat-biometria">
                                  Última
                                </span>
                              )}
                            </button>
                          </td>
                          <td className="text-right">
                            <CeldaHistorial clave="peso_kg" valor={medicion.peso_kg} medicion={medicion} />
                          </td>
                          <td className="text-right">
                            <CeldaHistorial clave="imc" valor={medicion.imc} medicion={medicion} />
                          </td>
                          <td className="text-right">
                            <CeldaHistorial
                              clave="grasa_corporal_pct"
                              valor={medicion.grasa_corporal_pct}
                              medicion={medicion}
                            />
                          </td>
                          <td className="text-right">
                            <CeldaHistorial
                              clave="masa_muscular_kg"
                              valor={medicion.masa_muscular_kg}
                              medicion={medicion}
                            />
                          </td>
                          <td className="text-right">
                            <CeldaHistorial
                              clave="agua_corporal_total_pct"
                              valor={medicion.agua_corporal_total_pct}
                              medicion={medicion}
                            />
                          </td>
                          <td className="text-right">
                            <CeldaHistorial
                              clave="grasa_visceral_indice"
                              valor={medicion.grasa_visceral_indice}
                              medicion={medicion}
                            />
                          </td>
                          {esMedico && (
                            <td className="text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => abrirEditar(medicion)}
                                  className="btn-icon h-8 w-8"
                                  aria-label={`Editar medición del ${fechaMedia(fechaInput(medicion.fecha))}`}
                                  title="Editar"
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setErrorEliminar('');
                                    setMedicionEliminar(medicion);
                                  }}
                                  className="btn-icon h-8 w-8 text-alerta-clinica hover:bg-alerta-clinica/10 hover:text-alerta-clinica"
                                  aria-label={`Eliminar medición del ${fechaMedia(fechaInput(medicion.fecha))}`}
                                  title="Eliminar"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
          )}
        </>
      )}

      <Modal
        abierto={modalFormulario}
        onCerrar={cerrarFormulario}
        titulo={
          medicionEditar
            ? 'Editar medición de composición corporal'
            : 'Registrar medición de composición corporal'
        }
        descripcion={
          medicionEditar
            ? `${fechaMedia(fechaInput(medicionEditar.fecha))}${
                pacienteNombre ? ` · ${pacienteNombre}` : ''
              }`
            : pacienteNombre
              ? `Paciente: ${pacienteNombre}`
              : 'Completa los valores de la bioimpedancia.'
        }
        ancho="max-w-3xl"
      >
        <FormularioComposicion
          pacienteId={pacienteId}
          pacienteNombre={pacienteNombre}
          medicion={medicionEditar}
          onGuardado={alGuardar}
          onCancelar={cerrarFormulario}
        />
      </Modal>

      <Modal
        abierto={Boolean(medicionEliminar)}
        onCerrar={() => {
          if (!eliminando) {
            setMedicionEliminar(null);
            setErrorEliminar('');
          }
        }}
        titulo="Eliminar medición"
        descripcion={
          medicionEliminar
            ? `Se eliminará la medición del ${fechaMedia(
                fechaInput(medicionEliminar.fecha)
              )}. Esta acción no se puede deshacer.`
            : ''
        }
      >
        <div className="space-y-4">
          {errorEliminar && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-alerta-clinica/25 bg-alerta-clinica/5 px-4 py-3 text-xs font-medium text-alerta-clinica"
            >
              <span aria-hidden="true" className="text-sm leading-none">
                ⚠
              </span>
              <span>{errorEliminar}</span>
            </div>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setMedicionEliminar(null);
                setErrorEliminar('');
              }}
              className="btn-secondary"
              disabled={eliminando}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmarEliminar}
              className="btn-danger"
              disabled={eliminando}
            >
              {eliminando ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              {eliminando ? 'Eliminando…' : 'Sí, eliminar'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        abierto={modalImportar}
        onCerrar={() => {
          if (!importando) cerrarImportar();
        }}
        titulo="Importar desde PDF"
        descripcion="Carga el informe de la báscula de bioimpedancia para registrar automáticamente la medición del paciente."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-dashed border-linea bg-papel px-4 py-6 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-cat-biometria-bg text-cat-biometria ring-1 ring-inset ring-cat-biometria/20">
              {importando ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Upload size={20} />
              )}
            </span>
            <p className="mt-3 text-sm font-medium text-tinta">
              {importando
                ? 'Leyendo el informe PDF…'
                : 'Selecciona el informe en PDF'}
            </p>
            <p className="mt-1 text-xs text-tinta/55">
              Formato admitido: PDF del informe de la báscula · Máximo 10 MB
            </p>
            <input
              ref={archivoRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={alSeleccionarArchivo}
              disabled={importando}
            />
            <button
              type="button"
              onClick={() => archivoRef.current?.click()}
              className="btn-secondary btn-sm mt-4"
              disabled={importando}
            >
              <FileText size={14} />
              Seleccionar PDF
            </button>
            {archivoImportar && (
              <p className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-tinta/70">
                <FileText size={13} className="text-cat-biometria" />
                <span className="max-w-full truncate font-medium text-tinta">
                  {archivoImportar.name}
                </span>
                <span className="dato-clinico text-tinta/45">
                  ({Math.max(1, Math.round(archivoImportar.size / 1024))} KB)
                </span>
              </p>
            )}
            {errorImportar && (
              <p
                role="alert"
                className="mt-2 text-xs font-medium text-alerta-clinica"
              >
                {errorImportar}
              </p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-cat-biometria/20 bg-cat-biometria-bg/60 px-4 py-3 text-xs leading-relaxed text-tinta/70">
            <Info size={15} className="mt-0.5 shrink-0 text-cat-biometria" />
            <p>
              <span className="font-semibold text-tinta">Lectura automática del informe.</span> Se
              extraerán la fecha de medición impresa y todos los valores de la báscula (composición
              corporal, control de peso, equilibrio, análisis segmentario, proporciones, grasa
              segmentaria y recomendaciones). El PDF no se guarda; solo se registran los datos
              leídos. El proceso puede tardar unos segundos.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-linea/70 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={cerrarImportar}
              className="btn-secondary"
              disabled={importando}
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={importarArchivo}
              className="btn-primary"
              disabled={!archivoImportar || importando}
              title={
                !archivoImportar ? 'Selecciona un archivo PDF' : undefined
              }
            >
              {importando ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Upload size={16} />
              )}
              {importando ? 'Leyendo PDF…' : 'Importar PDF'}
            </button>
            <button
              type="button"
              onClick={importarManualmente}
              className="btn-secondary"
              disabled={importando}
            >
              <Plus size={16} />
              Registrar manualmente
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
