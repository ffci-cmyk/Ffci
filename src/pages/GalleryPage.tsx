import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { EditorialPlate } from '../components/EditorialPlate';
import { filterGalleryItems } from '../utils/validation';
import type { GalleryItemRecord } from '../types';

interface GalleryPageProps {
  gallery: GalleryItemRecord[];
}

export function GalleryPage({ gallery }: GalleryPageProps) {
  const [mediaType, setMediaType] = useState<'all' | 'photo' | 'video'>('all');
  const [year, setYear] = useState('All');
  const [eventName, setEventName] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItemRecord | null>(null);

  const years = useMemo(
    () => ['All', ...Array.from(new Set(gallery.map((g) => g.year))).sort().reverse()],
    [gallery],
  );

  const eventNames = useMemo(
    () => ['All', ...Array.from(new Set(gallery.map((g) => g.eventName)))],
    [gallery],
  );

  const filtered = useMemo(
    () => filterGalleryItems(gallery, mediaType, year, eventName),
    [gallery, mediaType, year, eventName],
  );

  return (
    <div className="bg-white text-[#0A0A0A]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Archive</p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal mt-3">
            Photos & Videos Gallery
          </h1>
          <p className="text-base text-[#525252] mt-4 max-w-2xl leading-relaxed">
            Curated runway frames, exhibition studies, and recorded dialogues organized by year and
            event.
          </p>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-4">
              <span className="block text-xs font-medium text-[#525252] mb-1.5">Media Type</span>
              <div className="inline-flex bg-white border border-[#E4E3DF] p-1">
                {(
                  [
                    { id: 'all', label: 'All Media' },
                    { id: 'photo', label: 'Photos' },
                    { id: 'video', label: 'Videos' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMediaType(tab.id)}
                    className={`px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      mediaType === tab.id
                        ? 'bg-[#0A0A0A] text-white'
                        : 'text-[#525252] hover:text-[#0A0A0A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="gallery-year" className="block text-xs font-medium text-[#525252] mb-1.5">
                Year
              </label>
              <select
                id="gallery-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full bg-white border border-[#E4E3DF] px-3.5 py-2 text-sm tabular-nums focus:outline-none focus:border-[#0A0A0A]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y === 'All' ? 'All Years' : y}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-5">
              <label htmlFor="gallery-event" className="block text-xs font-medium text-[#525252] mb-1.5">
                Event
              </label>
              <select
                id="gallery-event"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="w-full bg-white border border-[#E4E3DF] px-3.5 py-2 text-sm focus:outline-none focus:border-[#0A0A0A]"
              >
                {eventNames.map((ev) => (
                  <option key={ev} value={ev}>
                    {ev === 'All' ? 'All Events' : ev}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-[#E4E3DF] bg-[#F5F5F3]">
            <p className="font-editorial text-2xl">No gallery records match these filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((item, idx) => (
              <figure key={item.id} className="space-y-3">
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="w-full text-left block group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B08D57]"
                  aria-label={`Open ${item.title}`}
                >
                  <EditorialPlate
                    label={item.plateLabel}
                    tone={item.mediaType === 'video' ? 'dark' : idx % 2 === 0 ? 'stone' : 'light'}
                    aspect="landscape"
                    isVideo={item.mediaType === 'video'}
                    index={`0${idx + 1}`}
                    compact
                  />
                </button>
                <figcaption className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
                    <span className="capitalize">{item.mediaType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.year}</span>
                  </div>
                  <h2 className="font-editorial text-xl text-[#0A0A0A]">{item.title}</h2>
                  <p className="text-xs text-[#525252]">{item.eventName}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
        >
          <div className="bg-white max-w-3xl w-full border border-[#E4E3DF]">
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E4E3DF]">
              <p className="text-xs text-[#525252] tabular-nums">
                {lightboxItem.mediaType.toUpperCase()} · {lightboxItem.year} · {lightboxItem.eventName}
              </p>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close gallery preview"
                className="p-1.5 text-[#525252] hover:text-[#0A0A0A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <EditorialPlate
              label={lightboxItem.plateLabel}
              caption={lightboxItem.caption}
              tone={lightboxItem.mediaType === 'video' ? 'dark' : 'stone'}
              aspect="landscape"
              isVideo={lightboxItem.mediaType === 'video'}
            />
            <div className="p-6 space-y-1.5">
              <h2 id="lightbox-title" className="font-editorial text-2xl">
                {lightboxItem.title}
              </h2>
              <p className="text-sm text-[#525252]">{lightboxItem.caption}</p>
              <p className="text-xs text-[#737373] pt-1">{lightboxItem.creditLabel}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
