import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ClipboardList,
  HeartPulse,
  Loader2,
  Plus,
  Save,
  ShieldAlert,
  X,
} from 'lucide-react';
import { Cargando, ErrorEstado } from '../Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { api } from '../../services/api.js';
import { fechaMedia } from '../../utils/formato.js';

const TIPOS_SANGRE = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const FORMULARIO_VACIO = {
  tipo_sangre: '',
  alergias: '',
  antecedentes_personales: '',
  antecedentes_familiares: '',
  factores_riesgo: [],
};

function normalizarFicha(ficha) {
  return {
    tipo_sangre: ficha?.tipo_sangre ?? '',
    alergias: ficha?.alergias ?? '',
    antecedentes_personales: ficha?.antecedentes_personales ?? '',
    antecedentes_familiares: ficha?.antecedentes_familiares ?? '',
    factores_riesgo: Array.isArray(ficha?.factores_riesgo)
      ? ficha.factores_riesgo.filter(Boolean)
      : [],
  };
}

/**
 * Ficha técnica del paciente (`historia_clinica_base`).
 * Es exclusiva del rol médico: el backend responde 403 al rol paciente.
 */
export default function FichaClinica({ pacienteId, editable = true }) {
  const { notificar } = useToast();
  const { datos, cargando, error, recargar, setDatos } = useFetch(
    pacienteId ? `/pacientes/${pacienteId}/historia-clinica-base` : null,
    { activo: Boolean(pacienteId) }
  );

  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [nuevoFactor, setNuevoFactor] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [sucio, setSucio] = useState(false);

  useEffect(() => {
    setFormulario(normalizarFicha(datos));
    setSucio(false);
  }, [datos]);

  const factores = useMemo(
    () => formulario.factores_riesgo,
    [formulario.factores_riesgo]
  );

  const cambiar = (campo, valor) => {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
    setSucio(true);
    if (errorFormulario) setErrorFormulario('');
  };

  const agregarFactor = () => {
    const valor = nuevoFactor.trim();
    if (!valor) return;
    if (
      formulario.factores_riesgo.some(
        (factor) => factor.toLowerCase() === valor.toLowerCase()
      )
    ) {
      setNuevoFactor('');
      return;
    }
    setFormulario((previo) => ({
      ...previo,
      factores_riesgo: [...previo.factores_riesgo, valor],
    }));
    setNuevoFactor('');
    setSucio(true);
  };

  const quitarFactor = (factor) => {
    setFormulario((previo) => ({
      ...previo,
      factores_riesgo: previo.factores_riesgo.filter((item) => item !== factor),
    }));
    setSucio(true);
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    if (!pacienteId) return;

    setGuardando(true);
    setErrorFormulario('');
    try {
      const guardado = await api(
        `/pacientes/${pacienteId}/historia-clinica-base`,
        {
          method: 'PATCH',
          body: {
            tipo_sangre: formulario.tipo_sangre || '',
            alergias: formulario.alergias || '',
            antecedentes_personales: formulario.antecedentes_personales || '',
            antecedentes_familiares: formulario.antecedentes_familiares || '',
            factores_riesgo: formulario.factores_riesgo,
          },
        }
      );
      setDatos(guardado);
      setSucio(false);
      notificar('Ficha clínica guardada correctamente.');
    } catch (err) {
      setErrorFormulario(err.message);
    } finally {
      setGuardando(false);
    }
  };

  if (cargando && datos === null) {
    return (
      <div className="card p-5">
        <Cargando filas={4} />
      </div>
    );
  }

  if (error) {
    return <ErrorEstado error={error} onReintentar={recargar} />;
  }

  return (
    <form onSubmit={guardar} className="space-y-4">
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-extrabold text-ink-900">Ficha clínica base</h2>
            <p className="mt-0.5 text-[11px] text-ink-400">
              {datos?.updated_at
                ? `Última actualización: ${fechaMedia(datos.updated_at)}`
                : 'Aún no hay datos registrados para este paciente.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-100">
            <HeartPulse size={11} />
            Solo personal médico
          </span>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="ficha-tipo-sangre">
              Tipo de sangre
            </label>
            <select
              id="ficha-tipo-sangre"
              className="input"
              value={formulario.tipo_sangre}
              onChange={(evento) => cambiar('tipo_sangre', evento.target.value)}
              disabled={!editable}
            >
              <option value="">Sin registrar</option>
              {TIPOS_SANGRE.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {tipo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="ficha-alergias">
              Alergias
            </label>
            <input
              id="ficha-alergias"
              className="input"
              value={formulario.alergias}
              onChange={(evento) => cambiar('alergias', evento.target.value)}
              placeholder="Ej. Penicilina, sulfas, látex"
              disabled={!editable}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="label" htmlFor="ficha-personales">
              Antecedentes personales
            </label>
            <textarea
              id="ficha-personales"
              className="input min-h-24 resize-y"
              value={formulario.antecedentes_personales}
              onChange={(evento) =>
                cambiar('antecedentes_personales', evento.target.value)
              }
              placeholder="Hipertensión, diabetes, cirugías, hospitalizaciones…"
              disabled={!editable}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="label" htmlFor="ficha-familiares">
              Antecedentes familiares
            </label>
            <textarea
              id="ficha-familiares"
              className="input min-h-24 resize-y"
              value={formulario.antecedentes_familiares}
              onChange={(evento) =>
                cambiar('antecedentes_familiares', evento.target.value)
              }
              placeholder="Cardiopatía isquémica, hipertensión, diabetes en familiares directos…"
              disabled={!editable}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="label" htmlFor="ficha-factor">
              Factores de riesgo
            </label>
            <div className="flex flex-wrap gap-2">
              {factores.length === 0 && (
                <span className="text-xs text-ink-400">Sin factores registrados.</span>
              )}
              {factores.map((factor) => (
                <span
                  key={factor}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-3 py-1 text-[11px] font-bold text-ink-700 ring-1 ring-inset ring-slate-200"
                >
                  {factor}
                  {editable && (
                    <button
                      type="button"
                      onClick={() => quitarFactor(factor)}
                      className="grid h-4 w-4 place-items-center rounded-full text-ink-400 transition hover:bg-slate-200 hover:text-ink-700"
                      aria-label={`Quitar ${factor}`}
                    >
                      <X size={10} />
                    </button>
                  )}
                </span>
              ))}
            </div>

            {editable && (
              <div className="mt-2 flex gap-2">
                <input
                  id="ficha-factor"
                  className="input"
                  value={nuevoFactor}
                  onChange={(evento) => setNuevoFactor(evento.target.value)}
                  onKeyDown={(evento) => {
                    if (evento.key === 'Enter' || evento.key === ',') {
                      evento.preventDefault();
                      agregarFactor();
                    }
                  }}
                  placeholder="Agregue un factor y presione Enter"
                />
                <button
                  type="button"
                  onClick={agregarFactor}
                  className="btn-secondary shrink-0"
                  disabled={!nuevoFactor.trim()}
                >
                  <Plus size={15} />
                  Agregar
                </button>
              </div>
            )}
          </div>
        </div>

        {errorFormulario && (
          <div className="mx-5 mb-5 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {errorFormulario}
          </div>
        )}

        {editable && (
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-cream-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-[11px] text-ink-400">
              <ShieldAlert size={13} />
              Esta ficha nunca se muestra en el portal del paciente.
            </p>
            <button
              type="submit"
              className="btn-primary"
              disabled={guardando || !sucio}
            >
              {guardando ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {guardando ? 'Guardando…' : 'Guardar ficha'}
            </button>
          </div>
        )}
      </div>

      {!datos && (
        <p className="flex items-center gap-2 rounded-xl bg-cream-100 px-4 py-3 text-[11px] leading-relaxed text-ink-500">
          <ClipboardList size={14} className="shrink-0" />
          Complete la ficha durante la primera consulta. Los antecedentes y factores de
          riesgo alimentan el historial clínico del paciente.
        </p>
      )}
    </form>
  );
}
