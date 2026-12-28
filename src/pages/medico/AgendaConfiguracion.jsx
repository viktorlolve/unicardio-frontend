import { useSearchParams } from 'react-router-dom';
import PestanasAgenda from '../../components/PestanasAgenda.jsx';
import AgendaConfiguracionLaboratorio from './AgendaConfiguracionLaboratorio.jsx';
import AgendaConfiguracionMedica from './AgendaConfiguracionMedica.jsx';

export default function AgendaConfiguracion() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pestana =
    searchParams.get('tab') === 'laboratorio' ? 'laboratorio' : 'medica';

  const cambiarPestana = (valor) => {
    const siguiente = new URLSearchParams(searchParams);
    if (valor === 'medica') {
      siguiente.delete('tab');
    } else {
      siguiente.set('tab', valor);
    }
    setSearchParams(siguiente, { replace: true });
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="eyebrow">Configuración</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
          Agenda y disponibilidad
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-tinta/60">
          Configure la plantilla semanal y los bloqueos de la agenda médica, o los días
          de atención, el cupo diario y los bloqueos puntuales de la agenda de
          laboratorio.
        </p>
      </header>

      <PestanasAgenda
        valor={pestana}
        onChange={cambiarPestana}
        contexto="configuracion"
      />

      <div
        id={`panel-configuracion-${pestana}`}
        role="tabpanel"
        aria-labelledby={`pestana-configuracion-${pestana}`}
        className="animar-entrada"
      >
        {pestana === 'medica' ? (
          <AgendaConfiguracionMedica />
        ) : (
          <AgendaConfiguracionLaboratorio />
        )}
      </div>
    </div>
  );
}
