import { useState } from 'react';
import { Loader2, Plus, Save } from 'lucide-react';
import { api } from '../../services/api.js';
import { fechaInput, hoyISO } from '../../utils/formato.js';
import {
  CAMPOS_COMPOSICION,
  CLAVES_COMPOSICION,
  GRUPOS_COMPOSICION,
  grupoTieneDatosComposicion,
  rangoTextoComposicion,
} from '../../data/composicionCorporal.js';

function estadoInicial(medicion) {
  const estado = {
    fecha: medicion?.fecha ? fechaInput(medicion.fecha) : hoyISO(),
    notas: medicion?.notas ?? '',
  };
  for (const campo of CAMPOS_COMPOSICION) {
    const valor = medicion?.[campo.clave];
    estado[campo.clave] =
      valor === null || valor === undefined ? '' : String(valor);
  }
  return estado;
}

function validarCampo(campo, texto) {
  if (texto === '' || texto === null || texto === undefined) return '';
  if (campo.tipo === 'texto') {
    return texto.length > (campo.maxLength ?? 120)
      ? `${campo.etiqueta} no debe exceder ${campo.maxLength ?? 120} caracteres.`
      : '';
  }
  const numero = Number(String(texto).replace(',', '.'));
  if (!Number.isFinite(numero)) return `${campo.etiqueta} debe ser un número.`;
  if (campo.tipo === 'entero' && !Number.isInteger(numero)) {
    return `${campo.etiqueta} debe ser un número entero.`;
  }
  if (numero < campo.min || numero > campo.max) {
    return `${campo.etiqueta} debe estar entre ${campo.min} y ${campo.max}${
      campo.unidad ? ` ${campo.unidad}` : ''
    }.`;
  }
  return '';
}

/** Grupo plegable para los valores segmentarios y de equilibrio. */
function GrupoAvanzado({ titulo, abiertoInicial, children }) {
  const [abierto, setAbierto] = useState(Boolean(abiertoInicial));
  return (
    <details
      open={abierto}
      onToggle={(evento) => setAbierto(evento.currentTarget.open)}
      className="rounded-xl border border-linea/70 bg-papel/40 px-4 py-3"
    >
      <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-cat-biometria">
        {titulo}
        <span className="ml-2 font-normal normal-case tracking-normal text-tinta/45">
          (avanzado)
        </span>
      </summary>
      <div className="mt-4 space-y-4">{children}</div>
    </details>
  );
}

export default function FormularioComposicion({
  pacienteId,
  pacienteNombre = '',
  medicion = null,
  onGuardado,
  onCancelar,
}) {
  const [form, setForm] = useState(() => estadoInicial(medicion));
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [guardando, setGuardando] = useState(false);
  const esEdicion = Boolean(medicion?.id);

  const cambiar = (clave, valor) => {
    setForm((actual) => ({ ...actual, [clave]: valor }));
    setErrores((actuales) => {
      if (!actuales[clave]) return actuales;
      const { [clave]: _omitido, ...resto } = actuales;
      return resto;
    });
    if (errorGeneral) setErrorGeneral('');
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    if (guardando) return;

    const nuevosErrores = {};
    for (const campo of CAMPOS_COMPOSICION) {
      const mensaje = validarCampo(campo, form[campo.clave]);
      if (mensaje) nuevosErrores[campo.clave] = mensaje;
    }
    if (form.notas.length > 2000) {
      nuevosErrores.notas = 'Las notas no deben exceder 2000 caracteres.';
    }
    if (!form.fecha) nuevosErrores.fecha = 'Indica la fecha de la medición.';
    if (Object.keys(nuevosErrores).length) {
      setErrores(nuevosErrores);
      setErrorGeneral('Revisa los campos marcados antes de guardar.');
      return;
    }

    const payload = {
      fecha: form.fecha,
      notas: form.notas.trim() ? form.notas.trim() : null,
    };
    let hayAlgunValor = false;
    for (const clave of CLAVES_COMPOSICION) {
      const campo = CAMPOS_COMPOSICION.find((item) => item.clave === clave);
      const texto = String(form[clave] ?? '').trim();
      if (!texto) {
        payload[clave] = null;
        continue;
      }
      hayAlgunValor = true;
      payload[clave] =
        campo.tipo === 'texto'
          ? texto
          : Number(texto.replace(',', '.'));
    }

    if (!hayAlgunValor) {
      setErrorGeneral('Registra al menos un valor de composición corporal antes de guardar.');
      return;
    }

    setGuardando(true);
    setErrorGeneral('');
    setErrores({});
    try {
      const cuerpo = esEdicion
        ? payload
        : { paciente_id: pacienteId, ...payload };
      const respuesta = await api(
        esEdicion ? `/composicion-corporal/${medicion.id}` : '/composicion-corporal',
        { method: esEdicion ? 'PATCH' : 'POST', body: cuerpo }
      );
      onGuardado?.(respuesta);
    } catch (error) {
      const detalles = Array.isArray(error?.detalles) ? error.detalles : [];
      if (detalles.length) {
        const porCampo = {};
        for (const detalle of detalles) {
          const clave = String(detalle?.campo ?? '').split('.')[0];
          if (clave && !porCampo[clave]) porCampo[clave] = detalle.mensaje;
        }
        setErrores(porCampo);
        setErrorGeneral(error.message || 'Revisa los campos marcados.');
      } else {
        setErrorGeneral(error?.message || 'No se pudo guardar la medición.');
      }
    } finally {
      setGuardando(false);
    }
  };

  const renderCampo = (campo) => {
    const id = `composicion-${campo.clave}`;
    const error = errores[campo.clave];
    const esTexto = campo.tipo === 'texto';
    const esTextoLargo = Boolean(campo.multilinea);
    const sugerencias = Array.isArray(campo.sugerencias) ? campo.sugerencias : [];
    const listaId = sugerencias.length ? `${id}-sugerencias` : undefined;
    const referencia =
      campo.refMin !== null && campo.refMin !== undefined
        ? `Ref. ${rangoTextoComposicion(campo)} ${campo.unidad}`
        : '';
    const anchoCompleto = esTexto || esTextoLargo;
    return (
      <div key={campo.clave} className={anchoCompleto ? 'sm:col-span-2' : ''}>
        <div className="flex items-baseline justify-between gap-2">
          <label className="label" htmlFor={id}>
            {campo.etiqueta}
          </label>
          {referencia && (
            <span className="dato-clinico mb-1.5 text-[10px] text-tinta/45">
              {referencia}
            </span>
          )}
        </div>
        {esTextoLargo ? (
          <textarea
            id={id}
            rows={3}
            maxLength={campo.maxLength ?? 120}
            className={`input resize-y ${error ? 'input-error' : ''}`}
            placeholder={campo.placeholder}
            value={form[campo.clave]}
            onChange={(evento) => cambiar(campo.clave, evento.target.value)}
          />
        ) : esTexto ? (
          <>
            <input
              id={id}
              type="text"
              list={listaId}
              maxLength={campo.maxLength ?? 120}
              className={`input ${error ? 'input-error' : ''}`}
              placeholder={campo.placeholder}
              value={form[campo.clave]}
              onChange={(evento) => cambiar(campo.clave, evento.target.value)}
            />
            {listaId && (
              <datalist id={listaId}>
                {sugerencias.map((sugerencia) => (
                  <option key={sugerencia} value={sugerencia} />
                ))}
              </datalist>
            )}
          </>
        ) : (
          <div className="relative">
            <input
              id={id}
              type="number"
              inputMode={campo.tipo === 'entero' ? 'numeric' : 'decimal'}
              step={campo.paso}
              min={campo.min}
              max={campo.max}
              className={`input ${campo.unidad ? 'pr-14' : ''} ${
                error ? 'input-error' : ''
              }`}
              placeholder={campo.tipo === 'entero' ? '0' : '0,0'}
              value={form[campo.clave]}
              onChange={(evento) => cambiar(campo.clave, evento.target.value)}
            />
            {campo.unidad && (
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] font-medium text-tinta/45">
                {campo.unidad}
              </span>
            )}
          </div>
        )}
        {campo.ayuda && !error && (
          <p className="mt-1 text-[11px] text-tinta/50">{campo.ayuda}</p>
        )}
        {error && (
          <p className="mt-1 text-[11px] font-medium text-alerta-clinica">{error}</p>
        )}
      </div>
    );
  };

  const renderGrupo = (grupo) => {
    const campos = CAMPOS_COMPOSICION.filter((campo) => campo.grupo === grupo.clave);
    const contenido = (
      <fieldset key={grupo.clave} className="space-y-3">
        <legend className="flex w-full items-center gap-2 text-xs font-semibold uppercase tracking-wide text-cat-biometria">
          <span className="h-3.5 w-1 rounded-full bg-cat-biometria" aria-hidden="true" />
          {grupo.titulo}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">{campos.map(renderCampo)}</div>
      </fieldset>
    );
    if (!grupo.avanzado) return contenido;
    return (
      <GrupoAvanzado
        key={grupo.clave}
        titulo={grupo.titulo}
        abiertoInicial={grupoTieneDatosComposicion(medicion, grupo.clave)}
      >
        {contenido}
      </GrupoAvanzado>
    );
  };

  return (
    <form onSubmit={enviar} className="space-y-5" noValidate>
      <div className="rounded-xl border border-cat-biometria/20 bg-cat-biometria-bg/60 px-4 py-3 text-xs leading-relaxed text-tinta/70">
        {esEdicion
          ? 'Modifica los valores registrados. Deja vacíos los campos que no apliquen.'
          : `Registra los valores de la bioimpedancia${
              pacienteNombre ? ` para ${pacienteNombre}` : ''
            }. Solo es obligatorio completar al menos un valor.`}
      </div>

      {errorGeneral && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-alerta-clinica/25 bg-alerta-clinica/5 px-4 py-3 text-xs font-medium text-alerta-clinica"
        >
          <span aria-hidden="true" className="text-sm leading-none">
            ⚠
          </span>
          <span>{errorGeneral}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-[minmax(0,200px)_1fr]">
        <div>
          <label className="label" htmlFor="composicion-fecha">
            Fecha de la medición <span className="text-alerta-clinica">*</span>
          </label>
          <input
            id="composicion-fecha"
            type="date"
            className={`input ${errores.fecha ? 'input-error' : ''}`}
            value={form.fecha}
            onChange={(evento) => cambiar('fecha', evento.target.value)}
          />
          {errores.fecha && (
            <p className="mt-1 text-[11px] font-medium text-alerta-clinica">{errores.fecha}</p>
          )}
        </div>
      </div>

      {GRUPOS_COMPOSICION.map(renderGrupo)}

      <div>
        <label className="label" htmlFor="composicion-notas">
          Notas clínicas <span className="font-normal text-tinta/45">(opcional)</span>
        </label>
        <textarea
          id="composicion-notas"
          rows={3}
          maxLength={2000}
          className={`input resize-y ${errores.notas ? 'input-error' : ''}`}
          placeholder="Observaciones de la medición, condiciones del estudio, plan indicado…"
          value={form.notas}
          onChange={(evento) => cambiar('notas', evento.target.value)}
        />
        {errores.notas && (
          <p className="mt-1 text-[11px] font-medium text-alerta-clinica">{errores.notas}</p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-linea/70 pt-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancelar} className="btn-secondary" disabled={guardando}>
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={guardando}>
          {guardando ? (
            <Loader2 size={16} className="animate-spin" />
          ) : esEdicion ? (
            <Save size={16} />
          ) : (
            <Plus size={16} />
          )}
          {guardando
            ? 'Guardando…'
            : esEdicion
              ? 'Guardar cambios'
              : 'Registrar medición'}
        </button>
      </div>
    </form>
  );
}
