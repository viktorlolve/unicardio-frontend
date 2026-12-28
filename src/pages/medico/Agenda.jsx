import { Link, useSearchParams } from 'react-router-dom';
import { Settings } from 'lucide-react';
import PestanasAgenda from '../../components/PestanasAgenda.jsx';
import AgendaMedica from './AgendaMedica.jsx';
import AgendaLaboratorio from './AgendaLaboratorio.jsx';

export default function Agenda() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pestana = searchParams.get('tab') === 'laboratorio' ? 'laboratorio' : 'medica';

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
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Agenda</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-tinta">
            Citas médicas y de laboratorio
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-tinta/60">
            Consulte y gestione las dos agendas de la unidad desde una misma página,
            cambiando entre la agenda médica y la de laboratorio.
          </p>
        </div>
        <Link
          to="/medico/agenda/configuracion"
          className="btn-secondary btn-sm self-start sm:self-auto"
        >
          <Settings size={15} />
          Configurar agenda
        </Link>
      </header>

      <PestanasAgenda valor={pestana} onChange={cambiarPestana} contexto="agenda" />

      <div
        id={`panel-agenda-${pestana}`}
        role="tabpanel"
        aria-labelledby={`pestana-agenda-${pestana}`}
        className="animar-entrada"
      >
        {pestana === 'medica' ? <AgendaMedica /> : <AgendaLaboratorio />}
      </div>
    </div>
  );
}
