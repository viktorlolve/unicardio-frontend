import { useMemo, useState } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import { api } from '../../services/api.js';
import { hoyISO, rangoReferencia } from '../../utils/formato.js';

const TIPOS_DATO = {
  numero: 'Número',
  texto: 'Texto',
  texto_largo: 'Texto largo',
  fecha: 'Fecha',
  seleccion: 'Selección',
};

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
  onGuardado,
  onCancelar,
}) {
  const campos = useMemo(
    () => (Array.isArray(tipo?.definicion_campos) ? tipo.definicion_campos : []),
    [tipo]
  );

  const [valores, setValores] = useState(() => {
    const inicial = {};
    for (const campo of campos) {
      const previo = estudio?.valores?.[campo.clave];
      if (previo !== undefined && previo !== null) inicial[campo.clave] = String(previo);
    }
    return inicial;
  });
  const [fecha, setFecha] = useState(estudio?.fecha ?? hoyISO());
  const [visible, setVisible] = useState(
    estudio?.visible_para_paciente ?? tipo?.visible_para_paciente_default ?? true
  );
  const [estado, setEstado] = useState(
    estudio ? (estudio.estado === 'cargado' ? 'completado' : estudio.estado) : null
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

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
            body: { ...cuerpo, paciente_id: pacienteId, tipo_estudio_id: tipo.id },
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

  return (
    <form onSubmit={guardar} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {campos.map((campo) => (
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
        ))}
      </div>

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
