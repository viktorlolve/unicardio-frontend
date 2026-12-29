import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Users } from 'lucide-react';
import Avatar from '../../components/Avatar.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import PanelComposicionCorporal from '../../components/composicion/PanelComposicionCorporal.jsx';
import { useFetch } from '../../hooks/useFetch.js';

/**
 * Página de composición corporal para médico y staff: elige un paciente de su
 * cartera visible y reutiliza el panel clínico con CRUD, PDF y tendencias.
 */
export default function ComposicionCorporalMedico() {
  const { datos, cargando, error, recargar } = useFetch('/pacientes');
  const [searchParams, setSearchParams] = useSearchParams();

  const pacientes = useMemo(() => (Array.isArray(datos) ? datos : []), [datos]);
  const idParam = searchParams.get('paciente_id');
  const paciente = useMemo(
    () => pacientes.find((item) => item.id === idParam) ?? pacientes[0] ?? null,
    [pacientes, idParam]
  );

  useEffect(() => {
    if (!pacientes.length || !paciente || paciente.id === idParam) return;
    const siguiente = new URLSearchParams(searchParams);
    siguiente.set('paciente_id', paciente.id);
    setSearchParams(siguiente, { replace: true });
  }, [pacientes, paciente, idParam, searchParams, setSearchParams]);

  const cambiarPaciente = (evento) => {
    const siguiente = new URLSearchParams(searchParams);
    siguiente.set('paciente_id', evento.target.value);
    setSearchParams(siguiente);
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Biometría</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Composición corporal
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta/60">
          Seguimiento del peso y la bioimpedancia de los pacientes. Selecciona un paciente para
          registrar, editar o descargar sus mediciones.
        </p>
      </header>

      {cargando && !datos && <Cargando filas={4} />}

      {error && !datos && <ErrorEstado error={error} onReintentar={recargar} />}

      {datos && pacientes.length === 0 && (
        <div className="card">
          <EmptyState
            icono={Users}
            titulo="Sin pacientes disponibles"
            descripcion="No hay pacientes visibles en tu cartera para consultar su composición corporal."
            accion={
              <Link to="/medico/pacientes" className="btn-secondary btn-sm">
                Ir a pacientes
              </Link>
            }
          />
        </div>
      )}

      {datos && paciente && (
        <>
          <section className="card flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar nombre={paciente.nombre} tamano="md" />
              <div className="min-w-0">
                <p className="eyebrow">Paciente seleccionado</p>
                <p className="truncate text-sm font-semibold text-tinta">
                  {paciente.nombre}
                </p>
                <p className="dato-clinico truncate text-[11px] text-tinta/50">
                  {paciente.cedula ? `${paciente.cedula} · ` : ''}
                  {paciente.email || 'Sin correo registrado'}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="min-w-0 sm:w-72">
                <label className="label" htmlFor="composicion-paciente">
                  Cambiar paciente
                </label>
                <select
                  id="composicion-paciente"
                  className="input"
                  value={paciente.id}
                  onChange={cambiarPaciente}
                >
                  {pacientes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nombre}
                      {item.cedula ? ` · ${item.cedula}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <Link
                to={`/medico/pacientes/${paciente.id}`}
                className="btn-secondary btn-sm shrink-0 justify-center"
              >
                Ver expediente
                <ChevronRight size={14} />
              </Link>
            </div>
          </section>

          <PanelComposicionCorporal
            key={paciente.id}
            modo="medico"
            pacienteId={paciente.id}
            pacienteNombre={paciente.nombre}
          />
        </>
      )}
    </div>
  );
}
