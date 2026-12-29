import { useMemo, useState } from 'react';
import {
  DollarSign,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Power,
  Save,
  Trash2,
} from 'lucide-react';
import Badge from '../../components/Badge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Modal from '../../components/Modal.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { formatearPrecio } from '../../components/TablaPrecios.jsx';
import { configCategoria } from '../../components/estudios/HistorialTimeline.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';

const CATEGORIAS = [
  { clave: 'laboratorio', etiqueta: 'Laboratorio' },
  { clave: 'imagen', etiqueta: 'Imagen' },
  { clave: 'consulta', etiqueta: 'Consulta' },
  { clave: 'biometria', etiqueta: 'Biometría' },
  { clave: 'otro', etiqueta: 'Otro' },
];

const TIPOS_DATO = [
  { clave: 'numero', etiqueta: 'Número' },
  { clave: 'texto', etiqueta: 'Texto' },
  { clave: 'texto_largo', etiqueta: 'Texto largo' },
  { clave: 'fecha', etiqueta: 'Fecha' },
  { clave: 'seleccion', etiqueta: 'Selección' },
];

const CAMPO_VACIO = {
  clave: '',
  etiqueta: '',
  tipo_dato: 'texto',
  unidad: '',
  rango_min: '',
  rango_max: '',
  opciones: '',
  seccion: '',
  grupo: '',
};

const FORM_VACIO = {
  nombre: '',
  categoria: 'laboratorio',
  precio: '',
  mostrar_publico: true,
  visible_para_paciente_default: true,
  activo: true,
  campos: [],
};

function slugClave(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

function campoSegunTipo(tipo = {}) {
  return {
    clave: tipo.clave ?? '',
    etiqueta: tipo.etiqueta ?? '',
    tipo_dato: tipo.tipo_dato ?? 'texto',
    unidad: tipo.unidad ?? '',
    rango_min:
      tipo.rango_min === null || tipo.rango_min === undefined ? '' : String(tipo.rango_min),
    rango_max:
      tipo.rango_max === null || tipo.rango_max === undefined ? '' : String(tipo.rango_max),
    opciones: Array.isArray(tipo.opciones) ? tipo.opciones.join(', ') : '',
    seccion: tipo.seccion ?? '',
    grupo: tipo.grupo ?? '',
  };
}

function formularioDesdeTipo(tipo) {
  return {
    nombre: tipo.nombre ?? '',
    categoria: tipo.categoria ?? 'otro',
    precio:
      tipo.precio === null || tipo.precio === undefined ? '' : String(tipo.precio),
    mostrar_publico: tipo.mostrar_publico !== false,
    visible_para_paciente_default: tipo.visible_para_paciente_default !== false,
    activo: tipo.activo !== false,
    campos: (Array.isArray(tipo.definicion_campos) ? tipo.definicion_campos : []).map(
      campoSegunTipo
    ),
  };
}

export default function TiposEstudioAdmin() {
  const { esMedico, esStaff } = useAuth();
  const puedeGestionar = esMedico || esStaff;
  const { notificar } = useToast();
  const { datos, cargando, error, recargar } = useFetch(
    '/tipos-estudio?incluir_inactivos=true'
  );

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formulario, setFormulario] = useState(FORM_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [precioModal, setPrecioModal] = useState({
    abierto: false,
    tipo: null,
    precio: '',
  });
  const [guardandoPrecio, setGuardandoPrecio] = useState(false);

  const tipos = useMemo(() => datos ?? [], [datos]);
  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return tipos;
    return tipos.filter((tipo) => tipo.nombre.toLowerCase().includes(texto));
  }, [tipos, busqueda]);

  const abrirNuevo = () => {
    setEditando(null);
    setFormulario({ ...FORM_VACIO, campos: [{ ...CAMPO_VACIO }] });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const abrirEdicion = (tipo) => {
    setEditando(tipo);
    setFormulario(formularioDesdeTipo(tipo));
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando) return;
    setModalAbierto(false);
    setEditando(null);
    setFormulario(FORM_VACIO);
    setErrorFormulario('');
  };

  const abrirEdicionPrecio = (tipo) => {
    setErrorFormulario('');
    setPrecioModal({
      abierto: true,
      tipo,
      precio:
        tipo.precio === null || tipo.precio === undefined
          ? ''
          : String(tipo.precio),
    });
  };

  const cerrarPrecioModal = () => {
    if (guardandoPrecio) return;
    setPrecioModal({ abierto: false, tipo: null, precio: '' });
    setErrorFormulario('');
  };

  const guardarPrecio = async (evento) => {
    evento.preventDefault();
    const { tipo } = precioModal;
    if (!tipo) return;

    if (precioModal.precio !== '') {
      const precioNumero = Number(precioModal.precio);
      if (!Number.isFinite(precioNumero) || precioNumero < 0) {
        setErrorFormulario('El precio debe ser un número mayor o igual a cero.');
        return;
      }
    }

    setGuardandoPrecio(true);
    setErrorFormulario('');
    try {
      await api(`/tipos-estudio/${tipo.id}`, {
        method: 'PATCH',
        body: {
          precio: precioModal.precio === '' ? null : Number(precioModal.precio),
        },
      });
      notificar('Precio actualizado.');
      recargar(true);
      setPrecioModal({ abierto: false, tipo: null, precio: '' });
    } catch (err) {
      setErrorFormulario(err.message);
    } finally {
      setGuardandoPrecio(false);
    }
  };

  const cambiar = (campo, valor) => {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
    if (errorFormulario) setErrorFormulario('');
  };

  const cambiarCampo = (indice, campo, valor) => {
    setFormulario((previo) => ({
      ...previo,
      campos: previo.campos.map((item, posicion) => {
        if (posicion !== indice) return item;
        const siguiente = { ...item, [campo]: valor };
        if (campo === 'etiqueta' && !item.clave) {
          siguiente.clave = slugClave(valor);
        }
        return siguiente;
      }),
    }));
    if (errorFormulario) setErrorFormulario('');
  };

  const agregarCampo = () => {
    setFormulario((previo) => ({
      ...previo,
      campos: [...previo.campos, { ...CAMPO_VACIO }],
    }));
  };

  const quitarCampo = (indice) => {
    setFormulario((previo) => ({
      ...previo,
      campos: previo.campos.filter((_, posicion) => posicion !== indice),
    }));
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    if (!formulario.nombre.trim()) {
      setErrorFormulario('El nombre del tipo de estudio es obligatorio.');
      return;
    }
    if (formulario.precio !== '') {
      const precioNumero = Number(formulario.precio);
      if (!Number.isFinite(precioNumero) || precioNumero < 0) {
        setErrorFormulario('El precio debe ser un número mayor o igual a cero.');
        return;
      }
    }

    const campos = formulario.campos
      .filter((campo) => campo.etiqueta.trim())
      .map((campo, indice) => ({
        clave: (campo.clave.trim() || slugClave(campo.etiqueta) || `campo_${indice + 1}`),
        etiqueta: campo.etiqueta.trim(),
        tipo_dato: campo.tipo_dato,
        unidad: campo.unidad.trim() || undefined,
        rango_min: campo.rango_min === '' ? null : campo.rango_min,
        rango_max: campo.rango_max === '' ? null : campo.rango_max,
        opciones:
          campo.tipo_dato === 'seleccion' && campo.opciones.trim()
            ? campo.opciones
                .split(',')
                .map((opcion) => opcion.trim())
                .filter(Boolean)
            : undefined,
        seccion: campo.seccion.trim() || undefined,
        grupo: campo.grupo.trim() || undefined,
      }));

    const claves = new Set();
    for (const campo of campos) {
      if (claves.has(campo.clave)) {
        setErrorFormulario(`La clave "${campo.clave}" está repetida.`);
        return;
      }
      claves.add(campo.clave);
    }

    setGuardando(true);
    setErrorFormulario('');
    try {
      const cuerpo = {
        nombre: formulario.nombre.trim(),
        categoria: formulario.categoria,
        precio: formulario.precio === '' ? null : Number(formulario.precio),
        mostrar_publico: formulario.mostrar_publico,
        visible_para_paciente_default:
          formulario.visible_para_paciente_default,
        activo: formulario.activo,
        definicion_campos: campos,
      };

      if (editando) {
        await api(`/tipos-estudio/${editando.id}`, {
          method: 'PATCH',
          body: cuerpo,
        });
        notificar('Tipo de estudio actualizado.');
      } else {
        await api('/tipos-estudio', { method: 'POST', body: cuerpo });
        notificar('Tipo de estudio creado.');
      }
      setModalAbierto(false);
      setEditando(null);
      setFormulario(FORM_VACIO);
      recargar(true);
    } catch (err) {
      setErrorFormulario(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const alternarActivo = async (tipo) => {
    try {
      await api(`/tipos-estudio/${tipo.id}`, {
        method: 'PATCH',
        body: { activo: tipo.activo === false },
      });
      notificar(
        tipo.activo === false
          ? 'Tipo de estudio reactivado.'
          : 'Tipo de estudio desactivado.'
      );
      recargar(true);
    } catch (err) {
      notificar(err.message, 'error');
    }
  };

  if (cargando && !datos) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-8 w-52" />
        <Cargando filas={5} />
      </div>
    );
  }

  if (error && !datos) {
    return <ErrorEstado error={error} onReintentar={recargar} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Motor de estudios</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
            Catálogo de tipos de estudio
          </h1>
          <p className="mt-1 text-sm text-tinta/60">
            Defina los campos de consultas, laboratorio e imagen. Los formularios del
            expediente se generan a partir de esta configuración.
          </p>
        </div>
        {puedeGestionar && (
          <button type="button" onClick={abrirNuevo} className="btn-primary">
            <Plus size={16} />
            Nuevo tipo
          </button>
        )}
      </div>

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <input
          className="input max-w-sm"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Buscar tipo de estudio…"
          aria-label="Buscar tipo de estudio"
        />
        <span className="text-xs text-tinta/50">
          {filtrados.length} de {tipos.length} tipo(s)
        </span>
      </div>

      {filtrados.length === 0 ? (
        <div className="card">
          <EmptyState
            icono={Layers}
            titulo="Sin tipos de estudio"
            descripcion="Cree el primer tipo para habilitar formularios dinámicos en el expediente."
          />
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtrados.map((tipo) => {
            const categoria = configCategoria(tipo.categoria);
            const Icono = categoria.icono ?? Layers;
            const activo = tipo.activo !== false;
            const campos = Array.isArray(tipo.definicion_campos)
              ? tipo.definicion_campos
              : [];

            return (
              <article key={tipo.id} className="card p-4">
                <div className="flex items-start gap-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${categoria.clase}`}
                  >
                    <Icono size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-sm font-semibold text-tinta">
                        {tipo.nombre}
                      </h2>
                      <Badge
                        etiqueta={categoria.etiqueta}
                        clase={categoria.clase}
                        punto={null}
                      />
                      {!activo && (
                        <Badge
                          etiqueta="Inactivo"
                          clase="bg-linea/50 text-tinta/60 ring-linea"
                          punto="bg-linea/50"
                        />
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-tinta/50">
                      <span className="inline-flex items-center gap-1">
                        {tipo.visible_para_paciente_default ? (
                          <Eye size={11} />
                        ) : (
                          <EyeOff size={11} />
                        )}
                        {tipo.visible_para_paciente_default
                          ? 'Visible al paciente por defecto'
                          : 'Oculto al paciente por defecto'}
                      </span>
                      <span>· {campos.length} campo(s)</span>
                      <span
                        className={`dato-clinico font-medium ${
                          tipo.precio === null || tipo.precio === undefined
                            ? 'text-tinta/50'
                            : 'text-tinta'
                        }`}
                      >
                        · {formatearPrecio(tipo.precio)}
                      </span>
                      <span
                        className={
                          tipo.mostrar_publico === false
                            ? 'text-cat-laboratorio'
                            : 'text-cat-imagen'
                        }
                      >
                        ·{' '}
                        {tipo.mostrar_publico === false
                          ? 'Oculto en landing pública'
                          : 'Visible en landing pública'}
                      </span>
                    </p>
                    {campos.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {campos.slice(0, 5).map((campo) => (
                          <span
                            key={campo.clave ?? campo.etiqueta}
                            className="rounded-full bg-linea/45 px-2 py-0.5 text-[10px] font-semibold text-tinta/60 ring-1 ring-inset ring-linea"
                          >
                            {campo.etiqueta ?? campo.clave}
                          </span>
                        ))}
                        {campos.length > 5 && (
                          <span className="text-[10px] font-semibold text-tinta/50">
                            +{campos.length - 5} más
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {puedeGestionar && (
                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => alternarActivo(tipo)}
                      className="btn-secondary btn-sm"
                    >
                      <Power size={13} />
                      {activo ? 'Desactivar' : 'Activar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => abrirEdicionPrecio(tipo)}
                      className="btn-secondary btn-sm"
                    >
                      <DollarSign size={13} />
                      Precio
                    </button>
                    <button
                      type="button"
                      onClick={() => abrirEdicion(tipo)}
                      className="btn-secondary btn-sm"
                    >
                      <Pencil size={13} />
                      Editar
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal
        abierto={modalAbierto}
        onCerrar={cerrarModal}
        titulo={editando ? 'Editar tipo de estudio' : 'Nuevo tipo de estudio'}
        descripcion="Los campos definidos aquí construyen el formulario del expediente y los resultados del estudio."
        ancho="max-w-3xl"
      >
        <form onSubmit={guardar} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="tipo-nombre">
                Nombre
              </label>
              <input
                id="tipo-nombre"
                className="input"
                value={formulario.nombre}
                onChange={(evento) => cambiar('nombre', evento.target.value)}
                placeholder="Ej. Ecocardiograma transtorácico"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="tipo-categoria">
                Categoría
              </label>
              <select
                id="tipo-categoria"
                className="input"
                value={formulario.categoria}
                onChange={(evento) => cambiar('categoria', evento.target.value)}
              >
                {CATEGORIAS.map((categoria) => (
                  <option key={categoria.clave} value={categoria.clave}>
                    {categoria.etiqueta}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="tipo-precio">
                Precio público (USD, opcional)
              </label>
              <input
                id="tipo-precio"
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={formulario.precio}
                onChange={(evento) => cambiar('precio', evento.target.value)}
                placeholder="Ej. 25.00 — vacío = Consultar"
              />
              <p className="mt-1 text-[11px] text-tinta/50">
                Se muestra en la tabla de precios de la página principal.
              </p>
            </div>
            <label className="flex items-start gap-2.5 self-start rounded-xl bg-papel px-3.5 py-3 text-sm ring-1 ring-inset ring-linea">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-linea text-carmesi"
                checked={formulario.mostrar_publico}
                onChange={(evento) =>
                  cambiar('mostrar_publico', evento.target.checked)
                }
              />
              <span>
                <span className="block font-semibold text-tinta">
                  Mostrar en la landing pública
                </span>
                <span className="mt-0.5 block text-[11px] text-tinta/50">
                  Si se desactiva, el tipo no aparece en la tabla pública de precios.
                </span>
              </span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-start gap-2.5 rounded-xl bg-papel px-3.5 py-3 text-sm ring-1 ring-inset ring-linea">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-linea text-carmesi"
                checked={formulario.visible_para_paciente_default}
                onChange={(evento) =>
                  cambiar('visible_para_paciente_default', evento.target.checked)
                }
              />
              <span>
                <span className="block font-semibold text-tinta">Visible al paciente</span>
                <span className="mt-0.5 block text-[11px] text-tinta/50">
                  Se copia al crear cada estudio; el médico puede cambiarlo después.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-2.5 rounded-xl bg-papel px-3.5 py-3 text-sm ring-1 ring-inset ring-linea">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-linea text-carmesi"
                checked={formulario.activo}
                onChange={(evento) => cambiar('activo', evento.target.checked)}
              />
              <span>
                <span className="block font-semibold text-tinta">Tipo activo</span>
                <span className="mt-0.5 block text-[11px] text-tinta/50">
                  Los tipos inactivos no aparecen al crear estudios nuevos.
                </span>
              </span>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-tinta">Campos del formulario</h3>
                <p className="mt-0.5 text-[11px] text-tinta/50">
                  Cada campo se convierte en una fila de resultados.
                </p>
              </div>
              <button type="button" onClick={agregarCampo} className="btn-secondary btn-sm">
                <Plus size={13} />
                Agregar campo
              </button>
            </div>

            {formulario.campos.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-linea bg-papel px-4 py-4 text-center text-xs text-tinta/50">
                Sin campos. Puede guardar el tipo vacío y completarlo después.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {formulario.campos.map((campo, indice) => (
                  <div
                    key={indice}
                    className="rounded-2xl border border-linea bg-white p-3.5"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[11px] font-medium text-tinta/50">
                        Campo {indice + 1}
                      </p>
                      <button
                        type="button"
                        onClick={() => quitarCampo(indice)}
                        className="btn-icon h-7 w-7 text-carmesi hover:bg-carmesi/5"
                        aria-label={`Quitar campo ${indice + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label">Etiqueta</label>
                        <input
                          className="input"
                          value={campo.etiqueta}
                          onChange={(evento) =>
                            cambiarCampo(indice, 'etiqueta', evento.target.value)
                          }
                          placeholder="Ej. Fracción de eyección"
                        />
                      </div>
                      <div>
                        <label className="label">Clave</label>
                        <input
                          className="input font-clinico text-xs"
                          value={campo.clave}
                          onChange={(evento) =>
                            cambiarCampo(indice, 'clave', evento.target.value)
                          }
                          placeholder="fraccion_eyeccion"
                        />
                      </div>
                      <div>
                        <label className="label">Sección (opcional)</label>
                        <input
                          className="input"
                          value={campo.seccion}
                          onChange={(evento) =>
                            cambiarCampo(indice, 'seccion', evento.target.value)
                          }
                          placeholder="Ej. Hemograma de Schilling"
                        />
                      </div>
                      <div>
                        <label className="label">Grupo en PDF (opcional)</label>
                        <input
                          className="input"
                          value={campo.grupo}
                          onChange={(evento) =>
                            cambiarCampo(indice, 'grupo', evento.target.value)
                          }
                          placeholder="Ej. Serie eritrocitaria (glóbulos rojos)"
                        />
                      </div>
                      <div>
                        <label className="label">Tipo de dato</label>
                        <select
                          className="input"
                          value={campo.tipo_dato}
                          onChange={(evento) =>
                            cambiarCampo(indice, 'tipo_dato', evento.target.value)
                          }
                        >
                          {TIPOS_DATO.map((tipo) => (
                            <option key={tipo.clave} value={tipo.clave}>
                              {tipo.etiqueta}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label">Unidad</label>
                        <input
                          className="input"
                          value={campo.unidad}
                          onChange={(evento) =>
                            cambiarCampo(indice, 'unidad', evento.target.value)
                          }
                          placeholder="Ej. %, mg/dL"
                        />
                      </div>

                      {campo.tipo_dato === 'numero' && (
                        <>
                          <div>
                            <label className="label">Rango mínimo</label>
                            <input
                              className="input"
                              type="number"
                              step="any"
                              value={campo.rango_min}
                              onChange={(evento) =>
                                cambiarCampo(indice, 'rango_min', evento.target.value)
                              }
                              placeholder="Opcional"
                            />
                          </div>
                          <div>
                            <label className="label">Rango máximo</label>
                            <input
                              className="input"
                              type="number"
                              step="any"
                              value={campo.rango_max}
                              onChange={(evento) =>
                                cambiarCampo(indice, 'rango_max', evento.target.value)
                              }
                              placeholder="Opcional"
                            />
                          </div>
                        </>
                      )}

                      {campo.tipo_dato === 'seleccion' && (
                        <div className="sm:col-span-2">
                          <label className="label">Opciones (separadas por coma)</label>
                          <input
                            className="input"
                            value={campo.opciones}
                            onChange={(evento) =>
                              cambiarCampo(indice, 'opciones', evento.target.value)
                            }
                            placeholder="Normal, Leve, Moderado, Severo"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errorFormulario && (
            <p
              role="alert"
              className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica"
            >
              <span aria-hidden="true">⚠</span>
              {errorFormulario}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-linea/70 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={cerrarModal}
              className="btn-secondary"
              disabled={guardando}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={guardando}>
              {guardando ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {guardando
                ? 'Guardando…'
                : editando
                  ? 'Guardar cambios'
                  : 'Crear tipo de estudio'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        abierto={precioModal.abierto}
        onCerrar={cerrarPrecioModal}
        titulo="Editar precio"
        descripcion={
          precioModal.tipo?.nombre
            ? `Precio público de ${precioModal.tipo.nombre}. Deje vacío para mostrar "Consultar".`
            : 'Defina el precio público del estudio.'
        }
        ancho="max-w-md"
      >
        <form onSubmit={guardarPrecio} className="space-y-4">
          <div>
            <label className="label" htmlFor="editar-precio">
              Precio público (USD)
            </label>
            <input
              id="editar-precio"
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={precioModal.precio}
              onChange={(evento) =>
                setPrecioModal((previo) => ({ ...previo, precio: evento.target.value }))
              }
              placeholder="Ej. 25.00 — vacío = Consultar"
              disabled={guardandoPrecio}
              autoFocus
            />
            <p className="mt-1 text-[11px] text-tinta/50">
              Se muestra en la tabla pública y en el historial del paciente.
            </p>
          </div>

          {errorFormulario && (
            <p
              role="alert"
              className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica"
            >
              <span aria-hidden="true">⚠</span>
              {errorFormulario}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-linea/70 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={cerrarPrecioModal}
              className="btn-secondary"
              disabled={guardandoPrecio}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={guardandoPrecio}>
              {guardandoPrecio ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {guardandoPrecio ? 'Guardando…' : 'Guardar precio'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
