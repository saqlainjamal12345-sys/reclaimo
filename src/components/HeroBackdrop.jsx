import React from 'react';

export default function HeroBackdrop({ variant = 'banner' }) {
  const isHero = variant === 'hero';

  return (
    <>
      <img
        src="/images/reclaimo-hero-plant.jpg"
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center ${
          isHero ? 'opacity-50 contrast-105' : 'opacity-25'
        }`}
      />
      <div
        className={`pointer-events-none absolute inset-0 ${
          isHero
            ? 'bg-gradient-to-r from-[#050D09]/95 via-[#07150E]/82 to-[#07150E]/45'
            : 'bg-gradient-to-r from-[#07110D]/92 via-[#091811]/82 to-[#091811]/65'
        }`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute inset-0 ${
          isHero
            ? 'bg-gradient-to-t from-[#07110D] via-transparent to-[#050D09]/55'
            : 'bg-gradient-to-t from-[#0B1912] via-transparent to-[#07110D]/40'
        }`}
        aria-hidden="true"
      />
    </>
  );
}
