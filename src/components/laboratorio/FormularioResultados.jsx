import { useState } from 'react';
import { AlertTriangle, Loader2, Save } from 'lucide-react';
import { api } from '../../services/api.js';
import { useToast } from '../../hooks/useToast.jsx';
import { rangoReferencia } from '../../utils/formato.js';

const estaFuera = (valor, parametro) => {
  const numero = Number(String(valor).replace(',', '.'));
  if (valor === '' || Number.isNaN(numero)) return false;
  return (
    (parametro.rango_referencia_min !== null &&
      parametro.rango_referencia_min !== undefined &&
      numero < parametro.rango_referencia_min) ||
    (parametro.rango_referencia_max !== null &&
      parametro.rango_referencia_max !== undefined &&
      numero > parametro.rango_referencia_max)
  );
};

export default function FormularioResultados({ examen, onGuardado, onCancelar }) {
  const { notificar } = useToast();
  const [valores, setValores] = useState(() =>
    Object.fromEntries(
      examen.parametros.map((parametro) => [
        parametro.id,
        examen.resultados?.find((resultado) => resultado.parametro_id === parametro.id)?.valor ?? '',
      ])
    )
  );
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (id, valor) => {
    setValores((previos) => ({ ...previos, [id]: valor }));
    if (error) setError('');
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    const resultados = examen.parametros
      .map((parametro) => ({
        parametro_id: parametro.id,
        valor: (valores[parametro.id] ?? '').trim(),
      }))
      .filter((resultado) => resultado.valor !== '');

    if (resultados.length === 0) {
      setError('Ingrese al menos un valor antes de guardar.');
      return;
    }

    setEnviando(true);
    setError('');
    try {
      const actualizado = await api(`/laboratorio/examenes/${examen.id}/resultados`, {
        method: 'POST',
        body: { resultados },
      });
      notificar('Resultados guardados correctamente.');
      onGuardado?.(actualizado);
    } catch (err) {
      setError(err.message);
      notificar(err.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={guardar} className="space-y-4">
      <div className="rounded-xl bg-cream-50 px-4 py-3 text-xs leading-relaxed text-ink-500 ring-1 ring-slate-100">
        Cargue los valores obtenidos. Los campos vacíos no se guardan y los que queden fuera
        del rango de referencia se marcarán automáticamente.
      </div>

      <div className="space-y-2.5">
        {examen.parametros.map((parametro) => {
          const valor = valores[parametro.id] ?? '';
          const fuera = estaFuera(valor, parametro);
          return (
            <label
              key={parametro.id}
              className={`block rounded-2xl border p-3.5 transition ${
                fuera ? 'border-coral-200 bg-coral-50/60' : 'border-slate-100 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-sm font-bold text-ink-900">
                    {parametro.nombre_parametro}
                  </span>
                  <span className="mt-0.5 block text-[11px] font-medium text-ink-400">
                    Referencia: {rangoReferencia(
                      parametro.rango_referencia_min,
                      parametro.rango_referencia_max,
                      parametro.unidad
                    )}
                  </span>
                </div>
                {fuera && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-coral-100 px-2 py-0.5 text-[10px] font-bold text-coral-600">
                    <AlertTriangle size={11} />
                    Fuera de rango
                  </span>
                )}
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={valor}
                  onChange={(evento) => cambiar(parametro.id, evento.target.value)}
                  placeholder="Valor"
                  maxLength={40}
                  className={`input py-2 ${fuera ? 'border-coral-300 focus:border-coral-400 focus:ring-coral-500/10' : ''}`}
                />
                {parametro.unidad && (
                  <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-2 text-xs font-bold text-ink-500">
                    {parametro.unidad}
                  </span>
                )}
              </div>
            </label>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
        >
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        {onCancelar && (
          <button type="button" onClick={onCancelar} className="btn-secondary">
            Cancelar
          </button>
        )}
        <button type="submit" disabled={enviando} className="btn-primary">
          {enviando ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {enviando ? 'Guardando…' : 'Guardar resultados'}
        </button>
      </div>
    </form>
  );
}
