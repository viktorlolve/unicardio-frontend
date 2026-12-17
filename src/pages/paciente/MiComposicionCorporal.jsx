import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CalendarDays,
  Flame,
  Percent,
  Scale,
  TrendingUp,
} from 'lucide-react';
import EmptyState from '../../components/EmptyState.jsx';
import GraficoTendencia from '../../components/GraficoTendencia.jsx';
import { Cargando, ErrorEstado } from '../../components/Cargando.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import {
  fechaCalendario,
  fechaInput,
  fechaMedia,
  rangoReferencia,
} from '../../utils/formato.js';

const METRICAS_DESTACADAS = [
  {
    clave: 'imc',
    etiqueta: 'IMC',
    unidad: 'kg/m²',
    icono: Activity,
  },
  {
    clave: 'peso',
    etiqueta: 'Peso',
    unidad: 'kg',
    icono: Scale,
  },
  {
    clave: 'grasa_corporal',
    etiqueta: '% grasa',
    unidad: '%',
    icono: Percent,
  },
  {
    clave: 'edad_metabolica',
    etiqueta: 'Edad metabólica',
    unidad: 'años',
    icono: Flame,
  },
];

const CLAVES_DESTACADAS = METRICAS_DESTACADAS.map((metrica) => metrica.clave);

const TENDENCIAS = [
  { clave: 'peso', titulo: 'Peso', unidad: 'kg' },
  { clave: 'grasa_corporal', titulo: '% grasa corporal', unidad: '%' },
  { clave: 'masa_muscular', titulo: '% masa muscular', unidad: '%' },
];

function resultadoDe(estudio, clave) {
  return (
    (estudio?.resultados ?? []).find(
      (resultado) =>
        resultado.parametro_id === clave || resultado.parametro?.id === clave
    ) ?? null
  );
}

function normalizarTexto(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function TarjetaMetrica({ metrica, resultado, grande = false }) {
  const Icono = metrica.icono;
  const valor = resultado?.valor ?? '—';
  const unidad = resultado?.parametro?.unidad ?? metrica.unidad;
  const fuera = resultado?.fuera_de_rango === true;
  const tieneRango =
    (resultado?.parametro?.rango_referencia_min !== null &&
      resultado?.parametro?.rango_referencia_min !== undefined) ||
    (resultado?.parametro?.rango_referencia_max !== null &&
      resultado?.parametro?.rango_referencia_max !== undefined);

  return (
    <article
      className={`card border-l-4 border-l-cat-biometria ${
        grande ? 'p-5 sm:p-6' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-semibold text-tinta/65">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-cat-biometria-bg text-cat-biometria ring-1 ring-inset ring-cat-biometria/20">
            <Icono size={15} />
          </span>
          {metrica.etiqueta}
        </span>
        {tieneRango && (
          <span className="dato-clinico text-[10px] text-tinta/40">
            Ref.{' '}
            {rangoReferencia(
              resultado.parametro.rango_referencia_min,
              resultado.parametro.rango_referencia_max
            )}
          </span>
        )}
      </div>

      <p className="mt-4 flex flex-wrap items-baseline gap-1.5">
        <span
          className={`dato-clinico font-medium ${
            grande ? 'text-3xl sm:text-4xl' : 'text-2xl'
          } ${fuera ? 'text-alerta-clinica' : 'text-tinta'}`}
        >
          {valor}
        </span>
        {valor !== '—' && unidad && (
          <span className="text-xs font-medium text-tinta/45">{unidad}</span>
        )}
        {fuera && (
          <span
            className="text-sm font-medium text-alerta-clinica"
            aria-label="Fuera de rango"
          >
            ⚠
          </span>
        )}
      </p>

      {!resultado && (
        <p className="mt-1 text-[10px] text-tinta/40">Sin valor en la última toma</p>
      )}
    </article>
  );
}

export default function MiComposicionCorporal() {
  const { datos, cargando, error, recargar } = useFetch(
    '/estudios?categoria=biometria',
    { intervalo: 30000 }
  );

  const estudios = useMemo(() => {
    const conValores = (datos ?? []).filter(
      (estudio) => (estudio.resultados ?? []).length > 0
    );
    const composicion = conValores.filter((estudio) =>
      normalizarTexto(estudio.tipo?.nombre).includes('composicion corporal')
    );
    const base = composicion.length ? composicion : conValores;
    return base
      .slice()
      .sort((a, b) => String(fechaInput(a.fecha)).localeCompare(String(fechaInput(b.fecha))));
  }, [datos]);

  const ultima = estudios[estudios.length - 1] ?? null;

  const otrasMediciones = useMemo(() => {
    if (!ultima) return [];
    return (ultima.resultados ?? []).filter(
      (resultado) => !CLAVES_DESTACADAS.includes(resultado.parametro_id)
    );
  }, [ultima]);

  const series = useMemo(() => {
    const mapa = {};
    for (const tendencia of TENDENCIAS) {
      mapa[tendencia.clave] = estudios
        .map((estudio) => {
          const resultado = resultadoDe(estudio, tendencia.clave);
          if (!resultado) return null;
          return {
            fecha: fechaInput(estudio.fecha) || estudio.fecha,
            valor: resultado.valor,
          };
        })
        .filter(Boolean);
    }
    return mapa;
  }, [estudios]);

  if (cargando && !datos) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-28 w-full rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="skeleton h-36 rounded-2xl" />
          <div className="skeleton h-36 rounded-2xl" />
        </div>
        <Cargando filas={3} />
      </div>
    );
  }

  if (error && !datos) {
    return <ErrorEstado error={error} onReintentar={recargar} />;
  }

  return (
    <div className="space-y-5">
      <header className="card overflow-hidden border-l-4 border-l-cat-biometria p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="chip bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/20">
              <Activity size={12} />
              Biometría
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-tinta">
              Composición corporal
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-tinta/60">
              Evolución de tus mediciones de bioimpedancia registradas en consulta.
            </p>
          </div>
          {ultima && (
            <p className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-papel px-3 py-1.5 text-xs font-semibold text-tinta/70 ring-1 ring-inset ring-linea">
              <CalendarDays size={13} className="text-cat-biometria" />
              Última toma: {fechaCalendario(fechaInput(ultima.fecha))}
            </p>
          )}
        </div>
      </header>

      {estudios.length === 0 ? (
        <div className="card">
          <EmptyState
            icono={Scale}
            titulo="Sin mediciones registradas"
            descripcion="Aún no tienes una medición registrada. Pregúntale a tu médico en tu próxima consulta."
          />
        </div>
      ) : (
        <>
          <section className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <TarjetaMetrica
                metrica={METRICAS_DESTACADAS[0]}
                resultado={resultadoDe(ultima, 'imc')}
                grande
              />
              <TarjetaMetrica
                metrica={METRICAS_DESTACADAS[1]}
                resultado={resultadoDe(ultima, 'peso')}
                grande
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TarjetaMetrica
                metrica={METRICAS_DESTACADAS[2]}
                resultado={resultadoDe(ultima, 'grasa_corporal')}
              />
              <TarjetaMetrica
                metrica={METRICAS_DESTACADAS[3]}
                resultado={resultadoDe(ultima, 'edad_metabolica')}
              />
            </div>
          </section>

          {otrasMediciones.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Activity size={15} className="text-tinta/45" />
                <h2 className="text-sm font-semibold text-tinta">
                  Otras mediciones de la última toma
                </h2>
                <span className="text-[11px] text-tinta/45">
                  {fechaMedia(ultima.fecha)}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {otrasMediciones.map((resultado) => {
                  const fuera = resultado.fuera_de_rango === true;
                  return (
                    <article
                      key={resultado.id}
                      className="card border-l-2 border-l-cat-biometria p-4"
                    >
                      <p className="text-[11px] font-semibold text-tinta/60">
                        {resultado.parametro?.nombre_parametro}
                      </p>
                      <p className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                        <span
                          className={`dato-clinico text-xl font-medium ${
                            fuera ? 'text-alerta-clinica' : 'text-tinta'
                          }`}
                        >
                          {resultado.valor}
                        </span>
                        {resultado.parametro?.unidad && (
                          <span className="text-[11px] font-medium text-tinta/45">
                            {resultado.parametro.unidad}
                          </span>
                        )}
                        {fuera && (
                          <span
                            className="text-sm font-medium text-alerta-clinica"
                            aria-label="Fuera de rango"
                          >
                            ⚠
                          </span>
                        )}
                      </p>
                      {(resultado.parametro?.rango_referencia_min !== null &&
                        resultado.parametro?.rango_referencia_min !== undefined) ||
                      (resultado.parametro?.rango_referencia_max !== null &&
                        resultado.parametro?.rango_referencia_max !==
                          undefined) ? (
                        <p className="dato-clinico mt-1 text-[10px] text-tinta/40">
                          Ref.{' '}
                          {rangoReferencia(
                            resultado.parametro.rango_referencia_min,
                            resultado.parametro.rango_referencia_max
                          )}
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-cat-biometria" />
              <h2 className="text-sm font-semibold text-tinta">
                Tendencias en el tiempo
              </h2>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              {TENDENCIAS.map((tendencia) => (
                <GraficoTendencia
                  key={tendencia.clave}
                  titulo={tendencia.titulo}
                  unidad={
                    resultadoDe(ultima, tendencia.clave)?.parametro?.unidad ??
                    tendencia.unidad
                  }
                  datos={series[tendencia.clave] ?? []}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
