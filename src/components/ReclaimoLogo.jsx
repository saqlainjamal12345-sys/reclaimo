import React from 'react';

export default function ReclaimoLogo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="relative shrink-0 overflow-hidden rounded-xl border border-[#FDCB04]/55 bg-[#E3EDE6] p-0.5 shadow-sm">
        <img
          src="/images/reclaimo-logo.png"
          alt="Reclaimo Sustainable Energy — From Waste to Worth"
          className={`${compact ? 'h-9 w-9' : 'h-11 w-11'} object-contain`}
        />
      </div>

      <div className="leading-tight whitespace-nowrap">
        <span
          className={`block font-display font-extrabold tracking-tight text-[#F3F7F4] ${
            compact ? 'text-base' : 'text-lg sm:text-xl'
          }`}
        >
          RECLAIMO
        </span>
        {!compact && (
          <span className="block text-[10px] font-bold tracking-wider uppercase text-[#FDCB04]">
            Sustainable Energy
          </span>
        )}
      </div>
    </div>
  );
}
