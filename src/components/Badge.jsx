export default function Badge({ etiqueta, clase, punto, className = '' }) {
  return (
    <span className={`chip ${clase} ${className}`}>
      {punto && <span className={`h-1.5 w-1.5 rounded-full ${punto}`} />}
      {etiqueta}
    </span>
  );
}

export function PuntoEstado({ clase }) {
  return <span className={`inline-block h-2 w-2 rounded-full ${clase}`} />;
}
