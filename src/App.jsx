import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './hooks/useAuth.jsx';
import { CargandoPantalla } from './components/Cargando.jsx';
import LayoutMedico from './layouts/LayoutMedico.jsx';
import LayoutPaciente from './layouts/LayoutPaciente.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import RegistroPaciente from './pages/RegistroPaciente.jsx';
import ActivarCuenta from './pages/ActivarCuenta.jsx';
import DashboardMedico from './pages/medico/DashboardMedico.jsx';
import Hoy from './pages/medico/Hoy.jsx';
import Pacientes from './pages/medico/Pacientes.jsx';
import PacienteDetalle from './pages/medico/PacienteDetalle.jsx';
import ComposicionCorporalMedico from './pages/medico/ComposicionCorporalMedico.jsx';
import Agenda from './pages/medico/Agenda.jsx';
import AgendaConfiguracion from './pages/medico/AgendaConfiguracion.jsx';
import GestionUsuarios from './pages/medico/GestionUsuarios.jsx';
import Laboratorio from './pages/medico/Laboratorio.jsx';
import TiposEstudioAdmin from './pages/medico/TiposEstudioAdmin.jsx';
import ChatMedico from './pages/medico/ChatMedico.jsx';
import InicioPaciente from './pages/paciente/InicioPaciente.jsx';
import SolicitarCita from './pages/paciente/SolicitarCita.jsx';
import SolicitarCitaLaboratorio from './pages/paciente/SolicitarCitaLaboratorio.jsx';
import MisCitas from './pages/paciente/MisCitas.jsx';
import MisDocumentos from './pages/paciente/MisDocumentos.jsx';
import MiTratamiento from './pages/paciente/MiTratamiento.jsx';
import MisEstudios from './pages/paciente/MisEstudios.jsx';
import MiComposicionCorporal from './pages/paciente/MiComposicionCorporal.jsx';
import ChatPaciente from './pages/paciente/ChatPaciente.jsx';
import MenuPaciente from './pages/paciente/MenuPaciente.jsx';

function RutaProtegida({ roles, children }) {
  const { usuario, cargando } = useAuth();

  if (cargando) return <CargandoPantalla />;
  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to={usuario.rol === 'paciente' ? '/paciente' : '/medico'} replace />;
  }
  return children;
}

function NoEncontrado() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-papel px-6 text-center">
      <p className="dato-clinico text-6xl font-medium text-carmesi">404</p>
      <h1 className="text-xl font-bold text-tinta">Página no encontrada</h1>
      <p className="max-w-sm text-sm text-tinta/60">
        La dirección que intentó abrir no existe o fue movida.
      </p>
      <a href="/" className="btn-primary">
        Volver al inicio
      </a>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<RegistroPaciente />} />
      <Route path="/activar-cuenta" element={<ActivarCuenta />} />

      <Route
        path="/medico"
        element={
          <RutaProtegida roles={['medico', 'staff']}>
            <LayoutMedico />
          </RutaProtegida>
        }
      >
        <Route index element={<Navigate to="hoy" replace />} />
        <Route path="hoy" element={<Hoy />} />
        <Route path="resumen" element={<DashboardMedico />} />
        <Route path="pacientes" element={<Pacientes />} />
        <Route path="pacientes/:id" element={<PacienteDetalle />} />
        <Route path="composicion-corporal" element={<ComposicionCorporalMedico />} />
        <Route path="agenda" element={<Agenda />} />
        <Route path="agenda/configuracion" element={<AgendaConfiguracion />} />
        <Route path="usuarios" element={<GestionUsuarios />} />
        <Route
          path="citas-laboratorio"
          element={<Navigate to="/medico/agenda?tab=laboratorio" replace />}
        />
        <Route path="laboratorio" element={<Laboratorio />} />
        <Route path="tipos-estudio" element={<TiposEstudioAdmin />} />
        <Route path="chat" element={<ChatMedico />} />
        <Route path="chat/:id" element={<ChatMedico />} />
      </Route>

      <Route
        path="/paciente"
        element={
          <RutaProtegida roles={['paciente']}>
            <LayoutPaciente />
          </RutaProtegida>
        }
      >
        <Route index element={<InicioPaciente />} />
        <Route path="solicitar-cita" element={<SolicitarCita />} />
        <Route path="solicitar-laboratorio" element={<SolicitarCitaLaboratorio />} />
        <Route path="citas" element={<MisCitas />} />
        <Route path="documentos" element={<MisDocumentos />} />
        <Route path="tratamiento" element={<MiTratamiento />} />
        <Route path="estudios" element={<MisEstudios />} />
        <Route path="composicion-corporal" element={<MiComposicionCorporal />} />
        <Route path="peso-corporal" element={<Navigate to="/paciente/composicion-corporal" replace />} />
        <Route path="resultados" element={<Navigate to="/paciente/estudios" replace />} />
        <Route path="chat" element={<ChatPaciente />} />
        <Route path="menu" element={<MenuPaciente />} />
      </Route>

      <Route path="/" element={<Landing />} />
      <Route path="*" element={<NoEncontrado />} />
    </Routes>
  );
}
