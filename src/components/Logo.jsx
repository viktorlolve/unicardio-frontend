import { HeartPulse } from 'lucide-react';

export default function Logo({ variante = 'claro', compacto = false, className = '' }) {
  const oscuro = variante === 'oscuro';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 via-brand-600 to-brand-800 text-white shadow-lg shadow-brand-950/25 ring-1 ring-white/20">
        <HeartPulse size={22} strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-coral-400" />
      </div>
      {!compacto && (
        <div className="min-w-0">
          <p
            className={`text-[17px] font-extrabold leading-none tracking-tight ${
              oscuro ? 'text-white' : 'text-ink-900'
            }`}
          >
            Unicardio<span className="text-coral-400">HA</span>
          </p>
          <p
            className={`mt-1 max-w-[190px] text-[9px] font-bold uppercase leading-[1.35] tracking-[0.13em] ${
              oscuro ? 'text-brand-100/70' : 'text-ink-400'
            }`}
          >
            Unidad Cardiovascular e Hipertensión Arterial
          </p>
        </div>
      )}
    </div>
  );
}
