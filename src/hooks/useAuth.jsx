import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { api, TOKEN_KEY } from '../services/api.js';

const AuthContext = createContext(null);

export const PUSH_SESION_KEY = 'unicardioha_push_pospuesto_sesion';

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let cancelado = false;
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      setCargando(false);
      return () => {
        cancelado = true;
      };
    }

    api('/auth/me')
      .then((datos) => {
        if (!cancelado) setUsuario(datos);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  const login = useCallback(async (identificador, password) => {
    const datos = await api('/auth/login', {
      method: 'POST',
      body: { identificador, password },
      token: null,
    });
    localStorage.setItem(TOKEN_KEY, datos.token);
    setUsuario(datos.usuario);
    return datos.usuario;
  }, []);

  const registrarPaciente = useCallback(async (formulario) => {
    const datos = await api('/auth/registro-paciente', {
      method: 'POST',
      body: formulario,
      token: null,
    });
    localStorage.setItem(TOKEN_KEY, datos.token);
    setUsuario(datos.usuario);
    return datos.usuario;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(PUSH_SESION_KEY);
    setUsuario(null);
  }, []);

  const actualizarUsuario = useCallback((cambios) => {
    setUsuario((actual) =>
      actual ? { ...actual, ...cambios } : actual
    );
  }, []);

  const valor = useMemo(
    () => ({
      usuario,
      cargando,
      login,
      registrarPaciente,
      logout,
      actualizarUsuario,
      esMedico: usuario?.rol === 'medico',
      esStaff: usuario?.rol === 'staff',
      esPaciente: usuario?.rol === 'paciente',
      esAdmin: usuario?.es_admin === true,
    }),
    [usuario, cargando, login, registrarPaciente, logout, actualizarUsuario]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return contexto;
}
