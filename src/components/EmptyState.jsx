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
        <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-cream-100 text-brand-600 ring-1 ring-brand-100">
          <Icono size={22} strokeWidth={1.8} />
        </span>
      )}
      <h3 className="text-sm font-extrabold text-ink-900">{titulo}</h3>
      {descripcion && (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-500">{descripcion}</p>
      )}
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}
