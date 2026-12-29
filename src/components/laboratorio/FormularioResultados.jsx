import { useState, useRef, useCallback } from 'react';
import { Loader2, Save } from 'lucide-react';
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

  // Referencias a cada input para mover el foco con la tecla Enter
  const inputRefs = useRef([]);

  const focusSiguiente = useCallback((indiceActual) => {
    const siguiente = inputRefs.current[indiceActual + 1];
    if (siguiente?.current) {
      siguiente.current.focus();
    }
  }, []);

  // Al presionar Enter se avanza al siguiente campo.
  // En el último campo se deja fluir el submit nativo del formulario para guardar.
  const onKeyDownInput = useCallback(
    (indiceActual, esUltimo) => (evento) => {
      if (evento.key === 'Enter') {
        if (esUltimo) {
          // No bloqueamos: el form se envía y guarda los resultados.
          return;
        }
        evento.preventDefault();
        focusSiguiente(indiceActual);
      }
    },
    [focusSiguiente]
  );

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
      <div className="rounded-xl bg-papel px-4 py-3 text-xs leading-relaxed text-tinta/60 ring-1 ring-linea">
        Cargue los valores obtenidos. Los campos vacíos no se guardan y los que queden fuera
        del rango de referencia se marcan con ⚠ junto al valor.
      </div>

      <div className="space-y-2">
        {examen.parametros.map((parametro, indice) => {
          const valor = valores[parametro.id] ?? '';
          const fuera = estaFuera(valor, parametro);
          return (
            <div
              key={parametro.id}
              className="rounded-xl border border-linea/80 bg-white p-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-sm font-semibold text-tinta">
                    {parametro.nombre_parametro}
                  </span>
                  <span className="dato-clinico mt-0.5 block text-[11px] font-normal text-tinta/50">
                    Referencia: {rangoReferencia(
                      parametro.rango_referencia_min,
                      parametro.rango_referencia_max,
                      parametro.unidad
                    )}
                  </span>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    id={`resultado-${parametro.id}`}
                    ref={(el) => {
                      inputRefs.current[indice] = el;
                    }}
                    type="text"
                    inputMode="decimal"
                    enterKeyHint={
                      indice === examen.parametros.length - 1 ? 'done' : 'next'
                    }
                    value={valor}
                    onChange={(evento) => cambiar(parametro.id, evento.target.value)}
                    onKeyDown={onKeyDownInput(indice, indice === examen.parametros.length - 1)}
                    placeholder="Valor"
                    maxLength={40}
                    aria-label={parametro.nombre_parametro}
                    className={`input dato-clinico py-2 ${
                      fuera
                        ? 'border-alerta-clinica/50 pr-9 text-alerta-clinica focus:border-alerta-clinica focus:ring-alerta-clinica/10'
                        : ''
                    }`}
                  />
                  {fuera && (
                    <span
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-alerta-clinica"
                      aria-label="Fuera de rango"
                    >
                      ⚠
                    </span>
                  )}
                </div>
                {parametro.unidad && (
                  <span className="dato-clinico shrink-0 rounded-lg bg-linea/50 px-2.5 py-2 text-xs font-medium text-tinta/60">
                    {parametro.unidad}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-2 text-sm font-medium text-alerta-clinica">
          <span aria-hidden="true">⚠</span>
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
