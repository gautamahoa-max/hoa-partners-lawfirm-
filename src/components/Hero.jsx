import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { handleSpaLink } from '../utils/router';

export default function Hero() {
  const { lang, t } = useLanguage();
  const hero = t.hero;
  const videoRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    const reduced = Boolean(mq?.matches);
    setPrefersReducedMotion(reduced);

    const videoEl = videoRef.current;
    if (!videoEl) return undefined;

    if (reduced) {
      videoEl.pause();
    } else {
      videoEl.play().catch(() => {});
    }

    const handleMotionChange = (e) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches && videoRef.current) {
        videoRef.current.pause();
      }
    };
    mq?.addEventListener?.('change', handleMotionChange);
    return () => mq?.removeEventListener?.('change', handleMotionChange);
  }, []);

  return (
    <section
      aria-label={lang === 'en' ? 'Firm Overview' : 'Giới thiệu hãng luật'}
      className="relative w-full min-h-[480px] sm:min-h-[540px] lg:min-h-[600px] flex items-center bg-[#07192E] text-white border-b border-white/10 overflow-hidden"
    >
      {/* Full-bleed Saigon urban pulse video canvas */}
      <video
        ref={videoRef}
        autoPlay={!prefersReducedMotion}
        muted
        loop
        playsInline
        preload="metadata"
        poster="/hero-saigon-poster.webp"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center block"
      >
        <source src="/hero-saigon-life.mp4" type="video/mp4" />
      </video>

      {/* Deep midnight navy directional scrims for crisp contrast while revealing Saigon skyline on the right */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07192E] via-[#07192E]/92 via-[54%] to-[#07192E]/30"
      />
      <div
        aria-hidden="true"
        className="lg:hidden pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07192E]/95 via-[#07192E]/88 to-[#07192E]/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07192E]/60 via-transparent to-[#07192E]/35"
      />

      {/* Unified Foreground Editorial Copy & CTAs */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="max-w-2xl text-left">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-200 mb-4 sm:mb-5 ykvn-accent-block">
            {hero.eyebrow}
          </p>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.16] text-white">
            <span className="block text-white">{hero.headlineLine1}</span>
            <span className="block mt-1.5 text-[#F0C16B]">{hero.headlineLine2}</span>
          </h1>

          <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
            <a
              href="/lien-he"
              onClick={(e) => handleSpaLink(e, '/lien-he')}
              className="min-h-[48px] px-7 py-3 rounded-full bg-[#FAF9F6] hover:bg-white dark:bg-[#FAF9F6] dark:hover:bg-white text-[#07192E] dark:text-[#07192E] font-semibold text-sm sm:text-base shadow-[0_10px_28px_rgba(0,0,0,0.32)] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0C16B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07192E] inline-flex items-center justify-center gap-2 text-center"
            >
              <span>{hero.primaryCta}</span>
              <span aria-hidden="true">→</span>
            </a>

            <a
              href="/bang-gia"
              onClick={(e) => handleSpaLink(e, '/bang-gia')}
              className="min-h-[48px] px-7 py-3 rounded-full bg-white/10 hover:bg-white/20 dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/25 hover:border-white/45 text-white dark:text-white font-semibold text-sm sm:text-base shadow-[0_4px_14px_rgba(0,0,0,0.2)] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0C16B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07192E] inline-flex items-center justify-center text-center"
            >
              {hero.secondaryCta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
