import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Loader2, Save } from 'lucide-react';
import { api } from '../../services/api.js';
import { fechaInput, fechaMedia, hoyISO, rangoReferencia } from '../../utils/formato.js';

const TIPOS_DATO = {
  numero: 'Número',
  texto: 'Texto',
  texto_largo: 'Texto largo',
  fecha: 'Fecha',
  seleccion: 'Selección',
};

/** Agrupa la definición plana en secciones -> bloques (campos sueltos o grupos). */
function agruparCampos(campos = []) {
  const secciones = [];
  const porSeccion = new Map();
  for (const campo of campos) {
    const claveSeccion = campo.seccion ?? '';
    let seccion = porSeccion.get(claveSeccion);
    if (!seccion) {
      seccion = { titulo: claveSeccion || null, bloques: [], porGrupo: new Map() };
      porSeccion.set(claveSeccion, seccion);
      secciones.push(seccion);
    }

    const claveGrupo = campo.grupo ?? '';
    if (!claveGrupo) {
      const ultimo = seccion.bloques[seccion.bloques.length - 1];
      if (ultimo?.tipo === 'campos') ultimo.campos.push(campo);
      else seccion.bloques.push({ tipo: 'campos', campos: [campo] });
      continue;
    }

    let grupo = seccion.porGrupo.get(claveGrupo);
    if (!grupo) {
      grupo = { tipo: 'grupo', titulo: claveGrupo, campos: [] };
      seccion.porGrupo.set(claveGrupo, grupo);
      seccion.bloques.push(grupo);
    }
    grupo.campos.push(campo);
  }
  return secciones;
}

function CampoDinamico({ campo, valor, onChange }) {
  const id = `campo-${campo.clave}`;
  const tipo = campo.tipo_dato ?? 'texto';
  const comun = {
    id,
    className: 'input',
    value: valor ?? '',
    onChange: (evento) => onChange(evento.target.value),
  };

  return (
    <div>
      <label className="label" htmlFor={id}>
        {campo.etiqueta}
        {campo.unidad && (
          <span className="ml-1 text-[10px] font-semibold normal-case text-tinta/50">
            ({campo.unidad})
          </span>
        )}
      </label>

      {tipo === 'texto_largo' && (
        <textarea {...comun} className="input min-h-24 resize-y" placeholder="Escriba aquí…" />
      )}

      {tipo === 'numero' && (
        <div className="relative">
          <input {...comun} type="number" step="any" inputMode="decimal" placeholder="0" />
          {campo.unidad && (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-tinta/50">
              {campo.unidad}
            </span>
          )}
        </div>
      )}

      {tipo === 'fecha' && <input {...comun} type="date" />}

      {tipo === 'seleccion' &&
        (Array.isArray(campo.opciones) && campo.opciones.length > 0 ? (
          <select {...comun}>
            <option value="">Seleccione…</option>
            {campo.opciones.map((opcion) => (
              <option key={opcion} value={opcion}>
                {opcion}
              </option>
            ))}
          </select>
        ) : (
          <input {...comun} placeholder="Escriba el valor…" />
        ))}

      {(tipo === 'texto' || !TIPOS_DATO[tipo]) && (
        <input {...comun} placeholder="Escriba el valor…" />
      )}

      {(campo.rango_min !== null && campo.rango_min !== undefined) ||
      (campo.rango_max !== null && campo.rango_max !== undefined) ? (
        <p className="mt-1 text-[11px] text-tinta/50">
          Referencia: {rangoReferencia(campo.rango_min, campo.rango_max, campo.unidad)}
        </p>
      ) : null}
    </div>
  );
}

export default function FormularioEstudioDinamico({
  tipo,
  pacienteId,
  estudio = null,
  fechaInicial = null,
  medicoId = null,
  onGuardado,
  onCancelar,
}) {
  const campos = useMemo(
    () => (Array.isArray(tipo?.definicion_campos) ? tipo.definicion_campos : []),
    [tipo]
  );
  const secciones = useMemo(() => agruparCampos(campos), [campos]);

  const [valores, setValores] = useState(() => {
    const inicial = {};
    for (const campo of campos) {
      const previo = estudio?.valores?.[campo.clave];
      if (previo !== undefined && previo !== null) inicial[campo.clave] = String(previo);
    }
    return inicial;
  });
  const [fecha, setFecha] = useState(
    () => (estudio?.fecha ? fechaInput(estudio.fecha) : fechaInicial ?? hoyISO())
  );
  const [visible, setVisible] = useState(
    estudio?.visible_para_paciente ?? tipo?.visible_para_paciente_default ?? true
  );
  const [estado, setEstado] = useState(
    estudio ? (estudio.estado === 'cargado' ? 'completado' : estudio.estado) : null
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [ultimoEstudio, setUltimoEstudio] = useState(null);

  // "Duplicar último": solo se consulta al crear un estudio nuevo y hay
  // un estudio previo del mismo paciente y tipo.
  useEffect(() => {
    if (estudio || !pacienteId || !tipo?.id) {
      setUltimoEstudio(null);
      return undefined;
    }
    let cancelado = false;
    setUltimoEstudio(null);
    api(
      `/estudios/ultimo?paciente_id=${encodeURIComponent(pacienteId)}&tipo_estudio_id=${encodeURIComponent(tipo.id)}`
    )
      .then((respuesta) => {
        if (cancelado) return;
        const previo =
          respuesta && typeof respuesta === 'object' && 'datos' in respuesta
            ? respuesta.datos
            : respuesta;
        setUltimoEstudio(previo ?? null);
      })
      .catch(() => {
        if (!cancelado) setUltimoEstudio(null);
      });
    return () => {
      cancelado = true;
    };
  }, [estudio, pacienteId, tipo?.id]);

  const duplicarUltimo = () => {
    if (!ultimoEstudio) return;
    const fuente =
      ultimoEstudio.valores && typeof ultimoEstudio.valores === 'object'
        ? ultimoEstudio.valores
        : {};
    const siguiente = {};
    for (const campo of campos) {
      const previo = fuente[campo.clave];
      if (previo !== undefined && previo !== null) siguiente[campo.clave] = String(previo);
    }
    setValores(siguiente);
    if (error) setError('');
  };

  const cambiarCampo = (clave, valor) => {
    setValores((previo) => ({ ...previo, [clave]: valor }));
    if (error) setError('');
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    if (!tipo?.id) {
      setError('Seleccione un tipo de estudio.');
      return;
    }

    const limpios = {};
    for (const [clave, valor] of Object.entries(valores)) {
      const texto = String(valor ?? '').trim();
      if (texto) limpios[clave] = texto;
    }

    const hayValores = Object.keys(limpios).length > 0;
    const estadoFinal =
      estado ?? (hayValores ? 'completado' : 'pendiente');

    setGuardando(true);
    setError('');
    try {
      const cuerpo = {
        fecha,
        valores: limpios,
        visible_para_paciente: Boolean(visible),
        estado: estadoFinal,
      };

      const guardado = estudio
        ? await api(`/estudios/${estudio.id}`, { method: 'PATCH', body: cuerpo })
        : await api('/estudios', {
            method: 'POST',
            body: {
              ...cuerpo,
              paciente_id: pacienteId,
              tipo_estudio_id: tipo.id,
              ...(medicoId ? { medico_id: medicoId } : {}),
            },
          });

      onGuardado?.(guardado);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  if (!campos.length) {
    return (
      <div className="space-y-4">
        <p className="rounded-xl bg-linea/45 px-4 py-3 text-sm text-tinta/60">
          Este tipo de estudio todavía no tiene campos definidos. Puede guardar el registro
          con la fecha y la visibilidad, o pedir al médico que complete el formato en el
          catálogo.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="estudio-fecha">
              Fecha
            </label>
            <input
              id="estudio-fecha"
              type="date"
              className="input"
              value={fecha}
              onChange={(evento) => setFecha(evento.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="estudio-estado">
              Estado
            </label>
            <select
              id="estudio-estado"
              className="input"
              value={estado ?? 'pendiente'}
              onChange={(evento) => setEstado(evento.target.value)}
            >
              <option value="pendiente">Pendiente</option>
              <option value="completado">Completado</option>
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2.5 rounded-xl bg-papel px-3.5 py-3 text-sm font-semibold text-tinta/80 ring-1 ring-inset ring-linea">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-linea text-carmesi"
            checked={Boolean(visible)}
            onChange={(evento) => setVisible(evento.target.checked)}
          />
          Visible para el paciente
        </label>
        {error && (
          <p className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica">
            <span aria-hidden="true">⚠</span>
            {error}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          {onCancelar && (
            <button type="button" className="btn-secondary" onClick={onCancelar} disabled={guardando}>
              Cancelar
            </button>
          )}
          <button type="submit" className="btn-primary" onClick={guardar} disabled={guardando}>
            {guardando ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {guardando ? 'Guardando…' : 'Guardar estudio'}
          </button>
        </div>
      </div>
    );
  }

  const renderCampo = (campo) => (
    <div
      key={campo.clave}
      className={campo.tipo_dato === 'texto_largo' ? 'sm:col-span-2' : ''}
    >
      <CampoDinamico
        campo={campo}
        valor={valores[campo.clave] ?? ''}
        onChange={(valor) => cambiarCampo(campo.clave, valor)}
      />
    </div>
  );

  return (
    <form onSubmit={guardar} className="space-y-4">
      <div className="space-y-5">
        {secciones.map((seccion, indiceSeccion) => (
          <div
            key={`${seccion.titulo ?? 'sin-titulo'}-${indiceSeccion}`}
            className="space-y-3"
          >
            {seccion.titulo && (
              <div className="flex items-center gap-2 border-b border-linea/70 pb-1.5">
                <span className="h-3.5 w-1 rounded-full bg-carmesi" aria-hidden="true" />
                <h4 className="text-sm font-bold text-tinta">{seccion.titulo}</h4>
              </div>
            )}

            {seccion.bloques.map((bloque, indiceBloque) =>
              bloque.tipo === 'grupo' ? (
                <div
                  key={`${bloque.titulo}-${indiceBloque}`}
                  className="rounded-2xl border border-linea bg-papel/50 p-3.5"
                >
                  <p className="mb-3 text-xs font-semibold text-tinta/70">
                    {bloque.titulo}
                  </p>
                  <div
                    className={`grid gap-4 ${
                      bloque.campos.length >= 3
                        ? 'sm:grid-cols-2 lg:grid-cols-4'
                        : 'sm:grid-cols-2'
                    }`}
                  >
                    {bloque.campos.map(renderCampo)}
                  </div>
                </div>
              ) : (
                <div
                  key={`campos-${indiceBloque}`}
                  className="grid gap-4 sm:grid-cols-2"
                >
                  {bloque.campos.map(renderCampo)}
                </div>
              )
            )}
          </div>
        ))}
      </div>

      {!estudio && ultimoEstudio && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cat-consulta-bg/60 px-3.5 py-2.5 ring-1 ring-inset ring-cat-consulta/15">
          <p className="text-[11px] font-medium leading-snug text-tinta/65">
            Hay un estudio previo de este tipo ({fechaMedia(ultimoEstudio.fecha)}). Puede
            reutilizar sus valores como punto de partida.
          </p>
          <button
            type="button"
            onClick={duplicarUltimo}
            className="btn-secondary btn-sm shrink-0"
          >
            <Copy size={14} />
            Duplicar último
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="estudio-fecha">
            Fecha del estudio
          </label>
          <input
            id="estudio-fecha"
            type="date"
            className="input"
            value={fecha}
            onChange={(evento) => setFecha(evento.target.value)}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="estudio-estado">
            Estado
          </label>
          <select
            id="estudio-estado"
            className="input"
            value={estado ?? 'auto'}
            onChange={(evento) =>
              setEstado(evento.target.value === 'auto' ? null : evento.target.value)
            }
          >
            <option value="auto">Automático (según valores)</option>
            <option value="pendiente">Pendiente</option>
            <option value="completado">Completado</option>
          </select>
        </div>
      </div>

      <label className="flex items-start gap-2.5 rounded-xl bg-papel px-3.5 py-3 text-sm ring-1 ring-inset ring-linea">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded border-linea text-carmesi"
          checked={Boolean(visible)}
          onChange={(evento) => setVisible(evento.target.checked)}
        />
        <span>
          <span className="block font-semibold text-tinta">Visible para el paciente</span>
          <span className="mt-0.5 block text-[11px] leading-relaxed text-tinta/50">
            {tipo.categoria === 'consulta'
              ? 'Las consultas nacen ocultas porque contienen notas técnicas del médico.'
              : 'Los resultados de laboratorio e imagen suelen ser visibles.'}
          </span>
        </span>
      </label>

      {error && (
        <p className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        {onCancelar && (
          <button type="button" className="btn-secondary" onClick={onCancelar} disabled={guardando}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn-primary" disabled={guardando}>
          {guardando ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
          {guardando ? 'Guardando…' : estudio ? 'Guardar cambios' : 'Registrar estudio'}
        </button>
      </div>
    </form>
  );
}
