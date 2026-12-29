import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

/**
 * Fetch simple con estado de carga, error, recarga manual y polling opcional.
 */
export function useFetch(ruta, { activo = true, intervalo = 0 } = {}) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(Boolean(activo));
  const [error, setError] = useState(null);

  const cargar = useCallback(
    async (silencioso = false) => {
      if (!ruta || !activo) {
        setCargando(false);
        return null;
      }
      if (!silencioso) setCargando(true);
      try {
        const respuesta = await api(ruta);
        setDatos(respuesta);
        setError(null);
        return respuesta;
      } catch (err) {
        setError(err);
        return null;
      } finally {
        if (!silencioso) setCargando(false);
      }
    },
    [ruta, activo]
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    if (!intervalo || !activo) return undefined;
    const id = setInterval(() => cargar(true), intervalo);
    return () => clearInterval(id);
  }, [intervalo, activo, cargar]);

  return { datos, cargando, error, recargar: cargar, setDatos };
}
