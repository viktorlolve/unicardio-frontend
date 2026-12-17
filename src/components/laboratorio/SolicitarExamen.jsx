import { useEffect, useState } from 'react';
import { FlaskConical, Loader2 } from 'lucide-react';
import { api } from '../../services/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useToast } from '../../hooks/useToast.jsx';
import { hoyISO, rangoReferencia } from '../../utils/formato.js';

export default function SolicitarExamen({
  pacienteId,
  pacienteNombre,
  onCreado,
  onCancelar,
}) {
  const { notificar } = useToast();
  const catalogo = useFetch('/laboratorio/catalogo');
  const pacientes = useFetch('/pacientes', { activo: !pacienteId });

  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(pacienteId || '');
  const [examenId, setExamenId] = useState('');
  const [fecha, setFecha] = useState(hoyISO());
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (pacienteId) setPacienteSeleccionado(pacienteId);
  }, [pacienteId]);

  const examenes = catalogo.datos ?? [];
  const listaPacientes = pacientes.datos ?? [];
  const examenElegido = examenes.find((examen) => examen.id === examenId);

  const enviar = async (evento) => {
    evento.preventDefault();
    if (!pacienteSeleccionado) {
      setError('Seleccione un paciente.');
      return;
    }
    if (!examenId) {
      setError('Seleccione el tipo de examen.');
      return;
    }

    setEnviando(true);
    setError('');
    try {
      const creado = await api('/laboratorio/examenes', {
        method: 'POST',
        body: {
          paciente_id: pacienteSeleccionado,
          examen_tipo_id: examenId,
          fecha: new Date(`${fecha}T12:00:00Z`).toISOString(),
        },
      });
      notificar('Examen solicitado y agregado a la lista de pendientes.');
      onCreado?.(creado);
    } catch (err) {
      setError(err.message);
      notificar(err.message, 'error');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4">
      {pacienteId ? (
        <div className="rounded-xl bg-papel px-4 py-3 ring-1 ring-linea">
          <p className="text-[11px] font-medium text-tinta/50">Paciente</p>
          <p className="mt-0.5 text-sm font-semibold text-tinta">{pacienteNombre}</p>
        </div>
      ) : (
        <div>
          <label className="label" htmlFor="examen-paciente">
            Paciente
          </label>
          <select
            id="examen-paciente"
            className="input"
            value={pacienteSeleccionado}
            onChange={(evento) => setPacienteSeleccionado(evento.target.value)}
            disabled={pacientes.cargando}
          >
            <option value="">Seleccione un paciente…</option>
            {listaPacientes.map((paciente) => (
              <option key={paciente.id} value={paciente.id}>
                {paciente.nombre}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="examen-tipo">
            Examen
          </label>
          <select
            id="examen-tipo"
            className="input"
            value={examenId}
            onChange={(evento) => setExamenId(evento.target.value)}
            disabled={catalogo.cargando}
          >
            <option value="">Seleccione…</option>
            {examenes.map((examen) => (
              <option key={examen.id} value={examen.id}>
                {examen.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="examen-fecha">
            Fecha de solicitud
          </label>
          <input
            id="examen-fecha"
            type="date"
            className="input"
            value={fecha}
            onChange={(evento) => setFecha(evento.target.value)}
            required
          />
        </div>
      </div>

      {examenElegido && (
        <div className="rounded-2xl border border-linea bg-papel p-4">
          <p className="flex items-center gap-2 text-xs font-semibold text-tinta">
            <FlaskConical size={14} className="text-cat-laboratorio" />
            Parámetros que incluye
          </p>
          <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
            {examenElegido.parametros.map((parametro) => (
              <li
                key={parametro.id}
                className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-1.5 text-xs ring-1 ring-inset ring-linea"
              >
                <span className="font-medium text-tinta/80">{parametro.nombre_parametro}</span>
                <span className="dato-clinico shrink-0 text-[11px] text-tinta/50">
                  {rangoReferencia(
                    parametro.rango_referencia_min,
                    parametro.rango_referencia_max,
                    parametro.unidad
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {catalogo.error && (
        <p className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica">
          <span aria-hidden="true">⚠</span>
          {catalogo.error.message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="flex items-start gap-1.5 text-sm font-medium text-alerta-clinica"
        >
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
          {enviando ? <Loader2 size={16} className="animate-spin" /> : <FlaskConical size={16} />}
          {enviando ? 'Solicitando…' : 'Solicitar examen'}
        </button>
      </div>
    </form>
  );
}
