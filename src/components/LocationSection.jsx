import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function LocationSection() {
  const { t, lang } = useLanguage();
  const location = t.location;
  const [activeId, setActiveId] = useState('hcm');
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const tabRefs = useRef([]);
  const mapContainerRef = useRef(null);

  useEffect(() => {
    if (shouldLoadMap) return undefined;
    const node = mapContainerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoadMap]);

  const offices = location?.offices || [];
  const activeOffice = offices.find((o) => o.id === activeId) || offices[0];
  if (!activeOffice) return null;

  const encodedQuery = encodeURIComponent(activeOffice.mapQuery);
  const embedUrl = `https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1s${encodedQuery}&hl=${lang === 'en' ? 'en' : 'vi'}&z=16`;
  const externalMapUrl =
    activeOffice.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  const handleSelectOffice = (id) => {
    setActiveId(id);
    setShouldLoadMap(true);
  };

  const handleTabKeyDown = (e, idx) => {
    if (offices.length < 2) return;
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % offices.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + offices.length) % offices.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = offices.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    handleSelectOffice(offices[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <section id="dia-diem" className="py-16 sm:py-20 bg-white scroll-mt-16 cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-[#0F2144] mb-8 sm:mb-10">
          {location.heading}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 border border-slate-200/80 shadow-[0_8px_30px_rgba(15,33,68,0.06)] bg-white overflow-hidden">
          {/* Cột thông tin văn phòng nền Navy đậm chuẩn editorial */}
          <div className="lg:col-span-4 min-w-0 bg-[#07192E] text-white p-8 sm:p-10 lg:px-11 lg:py-12 flex flex-col justify-between text-left">
            <div>
              {offices.length > 1 && (
                <div
                  className="flex items-center gap-6 border-b border-white/15 pb-3 mb-7"
                  role="tablist"
                  aria-label={location.heading}
                >
                  {offices.map((office, idx) => {
                    const isSelected = office.id === activeOffice.id;
                    return (
                      <button
                        key={office.id}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        id={`office-tab-${office.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-controls={`office-panel-${office.id}`}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => handleSelectOffice(office.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className={`relative pb-1 min-h-[36px] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                          isSelected
                            ? 'text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {office.tabLabel}
                        {isSelected && (
                          <span className="absolute left-0 right-0 -bottom-[13px] h-[2px] bg-white" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div
                id={`office-panel-${activeOffice.id}`}
                role="tabpanel"
                aria-labelledby={`office-tab-${activeOffice.id}`}
              >
                <h3 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight mb-4">
                  {activeOffice.city}
                </h3>

                {activeOffice.role && (
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-300 mb-2">
                    {activeOffice.role}
                  </p>
                )}

                <div className="space-y-0.5 text-sm sm:text-base text-slate-200/95 leading-relaxed">
                  {activeOffice.lines.map((line, idx) => (
                    <p key={idx}>{line}</p>
                  ))}
                </div>

                <p className="mt-6 text-sm sm:text-base text-slate-200/95">
                  <span>{location.voiceLabel} </span>
                  <a
                    href={`tel:${activeOffice.tel}`}
                    className="hover:text-white transition-colors"
                  >
                    {activeOffice.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="mt-8 pt-2">
              <a
                href={externalMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-white hover:text-amber-300 transition-colors group"
              >
                <span>{location.openMaps}</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </a>
            </div>
          </div>

          {/* Cột bản đồ Google Maps lazy-mounted */}
          <div
            ref={mapContainerRef}
            className="lg:col-span-8 min-w-0 min-h-[340px] sm:min-h-[380px] md:min-h-[420px] relative bg-slate-100 flex items-center justify-center"
          >
            {shouldLoadMap ? (
              <iframe
                key={`${activeOffice.id}-${lang}`}
                title={`${location.heading} - ${activeOffice.city}`}
                src={embedUrl}
                className="w-full h-full min-h-[340px] sm:min-h-[380px] md:min-h-[420px] border-0 block saturate-[0.78] contrast-[1.03]"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="p-6 text-center space-y-3 max-w-md">
                <p className="text-sm font-semibold text-[#0F2144]">
                  {activeOffice.city} — {activeOffice.lines.join(', ')}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShouldLoadMap(true)}
                    className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0F2144] text-white text-xs font-semibold hover:bg-[#162A56] transition-colors cursor-pointer"
                  >
                    {lang === 'en' ? 'Load Interactive Map' : 'Tải bản đồ tương tác'}
                  </button>
                  <a
                    href={externalMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-lg border border-[#0F2144]/30 text-[#0F2144] text-xs font-semibold hover:border-[#0F2144] transition-colors"
                  >
                    {location.openMaps} →
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
