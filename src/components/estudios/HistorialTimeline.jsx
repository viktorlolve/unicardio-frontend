import { useState } from 'react';
import {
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
import { configEstadoExamen } from '../../data/estados.js';
import { fechaMedia, rangoReferencia } from '../../utils/formato.js';

const CATEGORIAS = {
  laboratorio: {
    etiqueta: 'Laboratorio',
    clase: 'bg-brand-50 text-brand-700 ring-brand-100',
    icono: FlaskConical,
  },
  imagen: {
    etiqueta: 'Imagen',
    clase: 'bg-violet-50 text-violet-700 ring-violet-100',
    icono: ScanHeart,
  },
  consulta: {
    etiqueta: 'Consulta',
    clase: 'bg-coral-50 text-coral-600 ring-coral-100',
    icono: Stethoscope,
  },
  otro: {
    etiqueta: 'Otro',
    clase: 'bg-slate-100 text-slate-600 ring-slate-200',
    icono: FileHeart,
  },
};

export function configCategoria(categoria) {
  return (
    CATEGORIAS[categoria] ?? {
      etiqueta: categoria || 'Otro',
      clase: 'bg-slate-100 text-slate-600 ring-slate-200',
      icono: FileHeart,
    }
  );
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
    <div className="space-y-3">
      {estudios.map((estudio) => {
        const config = configEstadoExamen(estudio.estado);
        const categoria = configCategoria(estudio.tipo?.categoria);
        const Icono = categoria.icono;
        const abierto = abiertos.has(estudio.id);
        const visible = estudio.visible_para_paciente !== false;
        const fuera = (estudio.resultados ?? []).filter(
          (resultado) => resultado.fuera_de_rango
        ).length;

        return (
          <article key={estudio.id} className="card overflow-hidden">
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${categoria.clase}`}
                >
                  <Icono size={19} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-ink-900">
                      {estudio.tipo?.nombre ?? estudio.examen?.nombre ?? 'Estudio'}
                    </h3>
                    <Badge {...config} />
                    <Badge
                      etiqueta={categoria.etiqueta}
                      clase={categoria.clase}
                      punto={null}
                    />
                    {!visible && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 ring-1 ring-inset ring-slate-200">
                        <EyeOff size={10} />
                        Oculto al paciente
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-400">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={11} />
                      {fechaMedia(estudio.fecha)}
                    </span>
                    {estudio.solicitante?.nombre && <span>· {estudio.solicitante.nombre}</span>}
                    <span>· {(estudio.resultados ?? []).length} valor(es)</span>
                    {fuera > 0 && (
                      <span className="font-bold text-coral-600">· {fuera} fuera de rango</span>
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
              <div className="border-t border-slate-100">
                {(estudio.resultados ?? []).length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="tabla min-w-[560px]">
                      <thead>
                        <tr>
                          <th>Parámetro</th>
                          <th>Resultado</th>
                          <th>Unidad</th>
                          <th>Referencia</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {estudio.resultados.map((resultado) => (
                          <tr
                            key={resultado.id}
                            className={resultado.fuera_de_rango ? 'bg-coral-50/60' : ''}
                          >
                            <td className="text-sm font-semibold text-ink-900">
                              {resultado.parametro?.nombre_parametro}
                            </td>
                            <td
                              className={`text-sm font-extrabold ${
                                resultado.fuera_de_rango ? 'text-coral-600' : 'text-ink-900'
                              }`}
                            >
                              {resultado.valor}
                            </td>
                            <td className="text-xs text-ink-500">
                              {resultado.parametro?.unidad || '—'}
                            </td>
                            <td className="text-xs text-ink-500">
                              {rangoReferencia(
                                resultado.parametro?.rango_referencia_min,
                                resultado.parametro?.rango_referencia_max
                              )}
                            </td>
                            <td>
                              {resultado.fuera_de_rango ? (
                                <Badge
                                  etiqueta="Fuera de rango"
                                  clase="bg-coral-50 text-coral-600 ring-coral-200"
                                  punto="bg-coral-500"
                                />
                              ) : (
                                <Badge
                                  etiqueta="Normal"
                                  clase="bg-emerald-50 text-emerald-700 ring-emerald-200"
                                  punto="bg-emerald-500"
                                />
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="flex items-center gap-2 px-5 py-4 text-sm text-ink-400">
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
