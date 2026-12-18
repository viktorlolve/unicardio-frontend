export default function Logo({ variante = 'claro', compacto = false, className = '' }) {
  const oscuro = variante === 'oscuro';

  if (compacto) {
    return (
      <img
        src={oscuro ? '/minilogocolor.png' : '/minilogo.jpg'}
        alt="UnicardioHA"
        className={`h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm ${className}`}
      />
    );
  }

  return (
    <img
      src={oscuro ? '/logo-oscuro.png' : '/logo-claro.png'}
      alt="UnicardioHA — Unidad Cardiovascular e Hipertensión Arterial"
      className={`h-11 w-auto shrink-0 object-contain ${
        oscuro ? 'rounded-lg shadow-sm' : ''
      } ${className}`}
    />
  );
}
