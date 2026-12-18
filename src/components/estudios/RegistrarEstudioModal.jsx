import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../Modal.jsx';
import FormularioEstudioDinamico from './FormularioEstudioDinamico.jsx';
import { useFetch } from '../../hooks/useFetch.js';

/**
 * Modal para registrar una consulta/estudio desde la vista "Hoy" o la agenda.
 * Precarga paciente, médico y fecha; el selector de tipos se ordena por uso
 * del médico (GET /tipos-estudio?ordenar_por_uso=true&medico_id=).
 */
export default function RegistrarEstudioModal({
  abierto,
  onCerrar,
  paciente,
  medicoId = null,
  fecha = null,
  onGuardado,
}) {
  const [tipoEstudioId, setTipoEstudioId] = useState('');

  const parametros = new URLSearchParams({ ordenar_por_uso: 'true' });
  if (medicoId) parametros.set('medico_id', medicoId);
  const ruta = `/tipos-estudio?${parametros.toString()}`;

  const {
    datos: tipos,
    cargando,
    error,
  } = useFetch(ruta, { activo: abierto });

  const lista = useMemo(() => tipos ?? [], [tipos]);

  useEffect(() => {
    if (!abierto) {
      setTipoEstudioId('');
      return;
    }
    if (tipoEstudioId || !lista.length) return;
    const consulta = lista.find((tipo) => tipo.categoria === 'consulta');
    if (consulta) setTipoEstudioId(consulta.id);
  }, [abierto, lista, tipoEstudioId]);

  const tipoSeleccionado =
    lista.find((tipo) => tipo.id === tipoEstudioId) ?? null;

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Registrar consulta"
      descripcion={
        paciente?.nombre
          ? `Estudio o consulta para ${paciente.nombre}.`
          : 'Registre una consulta o estudio.'
      }
      ancho="max-w-2xl"
    >
      {!paciente?.id ? (
        <p className="rounded-xl bg-linea/45 px-4 py-3 text-sm text-tinta/60">
          Esta cita no tiene un paciente asignado.
        </p>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="registrar-estudio-tipo">
              Tipo de estudio
            </label>
            <select
              id="registrar-estudio-tipo"
              className="input"
              value={tipoEstudioId}
              onChange={(evento) => setTipoEstudioId(evento.target.value)}
              disabled={cargando}
            >
              <option value="">Seleccione el tipo de estudio…</option>
              {lista.map((tipo) => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.nombre}
                  {tipo.uso_por_medico > 0
                    ? ` · usado ${tipo.uso_por_medico} ${
                        tipo.uso_por_medico === 1 ? 'vez' : 'veces'
                      }`
                    : ''}
                </option>
              ))}
            </select>
            {cargando && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-tinta/50">
                <Loader2 size={12} className="animate-spin" />
                Cargando tipos de estudio…
              </p>
            )}
            {error && (
              <p className="mt-1.5 text-[11px] font-medium text-alerta-clinica">
                {error.message}
              </p>
            )}
          </div>

          {tipoSeleccionado ? (
            <FormularioEstudioDinamico
              key={tipoSeleccionado.id}
              tipo={tipoSeleccionado}
              pacienteId={paciente.id}
              fechaInicial={fecha}
              medicoId={medicoId}
              onGuardado={onGuardado}
              onCancelar={onCerrar}
            />
          ) : (
            <p className="rounded-xl bg-linea/45 px-4 py-3 text-sm text-tinta/60">
              Seleccione un tipo para cargar el formulario con sus campos.
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
