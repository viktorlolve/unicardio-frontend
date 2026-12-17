export default function EmptyState({
  icono: Icono,
  titulo = 'Sin datos por mostrar',
  descripcion,
  accion,
  compacto = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl text-center ${
 compacto ? 'px-4 py-8' : 'px-6 py-12'
 }`}
    >
      {Icono && (
        <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-linea/45 text-carmesi ring-1 ring-carmesi/10">
          <Icono size={22} strokeWidth={1.8} />
        </span>
      )}
      <h3 className="text-sm font-semibold text-tinta">{titulo}</h3>
      {descripcion && (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-tinta/60">{descripcion}</p>
      )}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}
