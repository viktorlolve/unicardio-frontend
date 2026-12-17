import { useState } from 'react';
import {
  Activity,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FileHeart,
  FlaskConical,
  Pencil,
  ScanHeart,
  Stethoscope,
} from 'lucide-react';
import Badge from '../Badge.jsx';
import EmptyState from '../EmptyState.jsx';
import { configCategoriaEstudio, configEstadoExamen } from '../../data/estados.js';
import { fechaMedia, rangoReferencia } from '../../utils/formato.js';

const ICONOS_CATEGORIA = {
  laboratorio: FlaskConical,
  imagen: ScanHeart,
  consulta: Stethoscope,
  biometria: Activity,
  otro: FileHeart,
};

export function configCategoria(categoria) {
  return configCategoriaEstudio(categoria);
}

export default function HistorialTimeline({ estudios = [], onEditar, editable = false }) {
  const [abiertos, setAbiertos] = useState(() => new Set());

  const alternar = (id) => {
    setAbiertos((previos) => {
      const siguiente = new Set(previos);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return siguiente;
    });
  };

  if (!estudios.length) {
    return (
      <div className="card">
        <EmptyState
          icono={FileHeart}
          titulo="Sin estudios registrados"
          descripcion="Los estudios, consultas e imágenes del paciente aparecerán aquí en orden cronológico."
        />
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {estudios.map((estudio) => {
        const config = configEstadoExamen(estudio.estado);
        const categoria = configCategoria(estudio.tipo?.categoria);
        const Icono = ICONOS_CATEGORIA[estudio.tipo?.categoria] || FileHeart;
        const abierto = abiertos.has(estudio.id);
        const visible = estudio.visible_para_paciente !== false;
        const fuera = (estudio.resultados ?? []).filter(
          (resultado) => resultado.fuera_de_rango
        ).length;

        return (
          <article
            key={estudio.id}
            className={`card overflow-hidden border-l-4 ${categoria.borde}`}
          >
            <div className="flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset ${categoria.clase}`}
                >
                  <Icono size={17} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-sm font-semibold text-tinta">
                      {estudio.tipo?.nombre ?? estudio.examen?.nombre ?? 'Estudio'}
                    </h3>
                    <Badge {...config} />
                    <Badge etiqueta={categoria.etiqueta} clase={categoria.clase} punto={null} />
                    {!visible && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cat-otro-bg px-2 py-0.5 text-[10px] font-medium text-cat-otro ring-1 ring-inset ring-cat-otro/20">
                        <EyeOff size={10} />
                        Oculto al paciente
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-tinta/50">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={11} />
                      {fechaMedia(estudio.fecha)}
                    </span>
                    {estudio.solicitante?.nombre && <span>· {estudio.solicitante.nombre}</span>}
                    <span>· {(estudio.resultados ?? []).length} valor(es)</span>
                    {fuera > 0 && (
                      <span className="text-alerta-clinica">
                        · {fuera} fuera de rango <span aria-hidden="true">⚠</span>
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
                {editable && onEditar && (
                  <button
                    type="button"
                    onClick={() => onEditar(estudio)}
                    className="btn-secondary btn-sm"
                  >
                    <Pencil size={13} />
                    Editar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => alternar(estudio.id)}
                  className="btn-secondary btn-sm"
                  aria-expanded={abierto}
                >
                  {abierto ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {abierto ? 'Ocultar' : 'Ver detalle'}
                </button>
              </div>
            </div>

            {abierto && (
              <div className="border-t border-linea/70">
                {(estudio.resultados ?? []).length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="tabla min-w-[560px]">
                      <thead>
                        <tr>
                          <th>Parámetro</th>
                          <th className="text-right">Resultado</th>
                          <th className="text-right">Unidad</th>
                          <th className="text-right">Referencia</th>
                        </tr>
                      </thead>
                      <tbody>
                        {estudio.resultados.map((resultado) => (
                          <tr key={resultado.id}>
                            <td className="text-sm font-medium text-tinta">
                              {resultado.parametro?.nombre_parametro}
                            </td>
                            <td className="text-right">
                              <span
                                className={`dato-clinico text-sm font-medium ${
                                  resultado.fuera_de_rango
                                    ? 'text-alerta-clinica'
                                    : 'text-tinta'
                                }`}
                              >
                                {resultado.valor}
                              </span>
                              {resultado.fuera_de_rango && (
                                <span
                                  className="ml-1.5 text-sm text-alerta-clinica"
                                  aria-label="Fuera de rango"
                                >
                                  ⚠
                                </span>
                              )}
                            </td>
                            <td className="dato-clinico text-right text-xs text-tinta/60">
                              {resultado.parametro?.unidad || '—'}
                            </td>
                            <td className="dato-clinico text-right text-xs text-tinta/60">
                              {rangoReferencia(
                                resultado.parametro?.rango_referencia_min,
                                resultado.parametro?.rango_referencia_max
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="flex items-center gap-2 px-4 py-4 text-sm text-tinta/50">
                    <Eye size={15} />
                    Estudio sin valores cargados todavía.
                  </p>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
