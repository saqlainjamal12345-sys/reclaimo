import React, { useState } from 'react';
import { Camera, MapPin, X, Maximize2 } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import FinalCTASection from '../components/FinalCTASection';

const categories = [
  'All',
  'UCO Collection Photos',
  'Restaurant Visits',
  'Biodiesel Plant',
  'Team Photos',
  'Certificates',
  'Awareness Campaigns',
];

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  const items =
    selectedCategory === 'All'
      ? siteConfig.galleryItems
      : siteConfig.galleryItems.filter((item) => item.category === selectedCategory);

  return (
    <div className="bg-[#07110D] text-[#F3F7F4]">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#0B1912] py-16 text-white sm:py-20">
        <img
          src="/images/refinery-silhouette.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 max-h-56 w-full object-cover opacity-10 invert"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-[#FDCB04]/50 bg-[#10291D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            Field Operations &amp; Bio-Refinery Visuals
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            Reclaimo Sustainable Energy Gallery
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Inside our daily Pan-India UCO pickups, restaurant visits, biodiesel storage plant, lab testing, certificates, and RUCO awareness campaigns.
          </p>
        </div>
      </section>

      {/* Filter Tabs & Grid */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  selectedCategory === cat
                    ? 'bg-[#FDCB04] text-[#07110D] shadow-sm'
                    : 'border border-[#25523C] bg-[#0E2018] text-[#D6E2DB] hover:border-[#FDCB04]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                onClick={() => setLightboxItem(item)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-[#25523C] bg-[#0E2018] shadow-soft transition hover:-translate-y-0.5 hover:border-[#FDCB04]"
              >
                <div className="relative h-60 overflow-hidden bg-[#07110D]">
                  <img
                    src={item.image}
                    alt={item.title}
                    className={`h-full w-full transition duration-300 group-hover:scale-105 ${
                      item.isCertificateCard ? 'bg-[#E3EDE6] object-contain p-6' : 'object-cover'
                    }`}
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-[#FDCB04]/50 bg-[#07110D]/90 px-3 py-1 text-[11px] font-bold text-[#FDCB04]">
                    {item.category}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-lg bg-black/70 p-1.5 text-white opacity-0 transition group-hover:opacity-100">
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </div>

                <div className="p-5">
                  <h2 className="font-display text-lg font-bold text-[#F3F7F4]">{item.title}</h2>
                  <p className="mt-1.5 text-sm text-[#C2D1C8]">{item.caption}</p>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#5BB42D]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{item.location}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FinalCTASection />

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
        >
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[#2A5C44] bg-[#0D1E16] text-[#F3F7F4] shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 z-10 rounded-xl bg-black/75 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxItem.image}
              alt={lightboxItem.title}
              className={`max-h-[65vh] w-full ${
                lightboxItem.isCertificateCard ? 'bg-[#E3EDE6] object-contain p-8' : 'object-cover'
              }`}
            />
            <div className="p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FDCB04]">
                <Camera className="h-4 w-4 text-[#5BB42D]" />
                <span>{lightboxItem.category}</span>
              </div>
              <h3 className="mt-1 font-display text-2xl font-extrabold text-[#F3F7F4]">
                {lightboxItem.title}
              </h3>
              <p className="mt-2 text-sm text-[#C2D1C8]">{lightboxItem.caption}</p>
              <p className="mt-2 text-xs font-semibold text-[#8FA899]">
                Location: {lightboxItem.location}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
