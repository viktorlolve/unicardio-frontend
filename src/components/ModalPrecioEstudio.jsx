import {
  Activity,
  DollarSign,
  FlaskConical,
  Layers,
  ScanHeart,
  Stethoscope,
} from 'lucide-react';
import Modal from './Modal.jsx';
import { formatearPrecio } from './TablaPrecios.jsx';

const ICONOS_CATEGORIA = {
  laboratorio: FlaskConical,
  imagen: ScanHeart,
  consulta: Stethoscope,
  biometria: Activity,
  otro: Layers,
};

const CLASE_CATEGORIA = {
  laboratorio: 'bg-cat-laboratorio-bg text-cat-laboratorio ring-cat-laboratorio/15',
  imagen: 'bg-cat-imagen-bg text-cat-imagen ring-cat-imagen/15',
  consulta: 'bg-cat-consulta-bg text-cat-consulta ring-cat-consulta/15',
  biometria: 'bg-cat-biometria-bg text-cat-biometria ring-cat-biometria/15',
  otro: 'bg-cat-otro-bg text-cat-otro ring-cat-otro/15',
};

const ETIQUETA_CATEGORIA = {
  laboratorio: 'Laboratorio',
  imagen: 'Imagen',
  consulta: 'Consulta',
  biometria: 'Biometría',
  otro: 'Otros servicios',
};

/**
 * Modal simple de solo lectura del precio de un estudio.
 * Se abre desde cualquier botón (tabla pública, historial del paciente,
 * detalle de paciente, etc.). No permite editar: para eso está
 * TiposEstudioAdmin (staff/médico).
 */
export default function ModalPrecioEstudio({
  abierto,
  onCerrar,
  estudio,
}) {
  const nombre = estudio?.nombre ?? 'Estudio';
  const categoria = estudio?.categoria ?? 'otro';
  const precio = estudio?.precio ?? null;
  const activo = estudio?.activo !== false;
  const publico = estudio?.mostrar_publico !== false;
  const tienePrecio = precio !== null && precio !== undefined;
  const tieneInfoEstado =
    typeof estudio?.activo === 'boolean' ||
    typeof estudio?.mostrar_publico === 'boolean';

  const Icono = ICONOS_CATEGORIA[categoria] ?? ICONOS_CATEGORIA.otro;
  const clase = CLASE_CATEGORIA[categoria] ?? CLASE_CATEGORIA.otro;
  const etiqueta = ETIQUETA_CATEGORIA[categoria] ?? ETIQUETA_CATEGORIA.otro;

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={`Precio de ${nombre}`}
      descripcion="Valor de referencia del estudio en la unidad."
      ancho="max-w-md"
      pie={
        <div className="flex justify-end">
          <button type="button" onClick={onCerrar} className="btn-secondary btn-sm">
            Entendido
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${clase}`}
          >
            <Icono size={18} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-tinta/50">
              {etiqueta}
            </p>
            <h3 className="truncate text-sm font-semibold text-tinta">{nombre}</h3>
          </div>
        </div>

        <div className="rounded-2xl border border-linea bg-papel p-5">
          <div className="flex items-baseline gap-2">
            <span className="text-sm text-tinta/50">Precio de referencia</span>
            <span
              className={`text-2xl font-bold tracking-tight ${
                tienePrecio ? 'dato-clinico text-tinta' : 'text-tinta/40'
              }`}
            >
              {formatearPrecio(precio)}
            </span>
          </div>
          {!tienePrecio && (
            <p className="mt-1.5 text-xs text-tinta/50">
              Este estudio no tiene precio definido. Consulte valores en la unidad.
            </p>
          )}
          <div className="mt-3 flex items-center gap-2">
            <DollarSign size={14} className="shrink-0 text-tinta/40" />
            <span className="text-[11px] text-tinta/50">
              Precio orientativo; el valor final se confirma al agendar.
            </span>
          </div>
        </div>

        {tieneInfoEstado && (
          <div className="grid gap-2 text-xs text-tinta/50">
            <span>
              <span className="font-semibold text-tinta">Estado:</span>{' '}
              {activo ? 'Activo' : 'Inactivo'}
            </span>
            <span>
              <span className="font-semibold text-tinta">Visible al público:</span>{' '}
              {publico ? 'Sí' : 'No'}
            </span>
          </div>
        )}
      </div>
    </Modal>
  );
}
