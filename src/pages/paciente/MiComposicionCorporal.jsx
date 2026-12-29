import PanelComposicionCorporal from '../../components/composicion/PanelComposicionCorporal.jsx';

/**
 * Vista del paciente: solo consulta de sus mediciones de composición corporal
 * y descarga del informe PDF. No permite crear, editar ni eliminar.
 */
export default function MiComposicionCorporal() {
  return <PanelComposicionCorporal modo="paciente" />;
}
