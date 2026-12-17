import { HeartPulse } from 'lucide-react';

export default function Logo({ variante = 'claro', compacto = false, className = '' }) {
  const oscuro = variante === 'oscuro';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-carmesi text-white shadow-sm ring-1 ring-carmesi-oscuro/20">
        <HeartPulse size={22} strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-papel bg-papel" />
      </div>
      {!compacto && (
        <div className="min-w-0">
          <p
            className={`text-[17px] font-extrabold leading-none tracking-tight ${
              oscuro ? 'text-white' : 'text-tinta'
            }`}
          >
            Unicardio
            <span className={oscuro ? 'text-papel/75' : 'text-carmesi'}>HA</span>
          </p>
          <p
            className={`mt-1 max-w-[190px] text-[10px] font-semibold leading-[1.35] tracking-[0.02em] ${
              oscuro ? 'text-white/65' : 'text-tinta/55'
            }`}
          >
            Unidad Cardiovascular e Hipertensión Arterial
          </p>
        </div>
      )}
    </div>
  );
}
