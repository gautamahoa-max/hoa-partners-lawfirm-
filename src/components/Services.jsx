import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { getPracticeAreaPath } from '../i18n/practiceAreas';
import { handleSpaLink } from '../utils/router';
import CaseWorkflowTimeline from './CaseWorkflowTimeline';

const PRACTICE_IMAGE_MAP = {
  litigation: '/practice/litigation.jpg',
  'real-estate': '/practice/real-estate.jpg',
  inheritance: '/practice/inheritance.jpg',
  contract: '/practice/contract.jpg',
  family: '/practice/family.jpg',
  tort: '/practice/tort.jpg',
};

function PracticeAreaCard({ item, idx }) {
  const imageSrc = PRACTICE_IMAGE_MAP[item.id] || PRACTICE_IMAGE_MAP.litigation;
  const [cardRef, isVisible] = useScrollReveal({ rootMargin: '0px 0px -40px 0px' });
  const href = getPracticeAreaPath(item.id);
  const staggerDelay = idx % 3 === 1 ? 'lg:delay-75' : idx % 3 === 2 ? 'lg:delay-150' : '';

  return (
    <div
      ref={cardRef}
      className={`h-full transition-all duration-700 ease-out transform motion-reduce:transition-none ${staggerDelay} ${
        isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.98]'
      }`}
    >
      <a
        href={href}
        onClick={(e) => handleSpaLink(e, href)}
        className="block h-full rounded-[22px] md:rounded-[26px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2144] focus-visible:ring-offset-2"
      >
        <article className="group relative h-full overflow-hidden rounded-[22px] md:rounded-[26px] bg-white/65 hover:bg-white/85 backdrop-blur-2xl backdrop-saturate-150 border border-white/85 shadow-[0_16px_44px_rgba(15,33,68,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)] hover:shadow-[0_24px_56px_rgba(15,33,68,0.14),inset_0_1px_1px_rgba(255,255,255,1)] hover:-translate-y-1 flex flex-col text-left transition-all duration-300">
          {/* Specular top-rim refraction */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white to-transparent"
          />

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200/70">
            <img
              src={imageSrc}
              alt={item.title}
              width={960}
              height={600}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2144]/15 via-transparent to-white/10"
            />
          </div>

          <div className="relative z-10 flex flex-1 items-center px-5 py-4 md:px-6 md:py-5">
            <h3 className="text-base sm:text-lg font-bold text-[#0F2144] group-hover:text-amber-700 leading-snug tracking-tight transition-colors">
              {item.title}
            </h3>
          </div>
        </article>
      </a>
    </div>
  );
}

export default function Services() {
  const { t } = useLanguage();
  const servicesText = t.services;

  return (
    <section id="linh-vuc" className="border-b border-slate-200/80 overflow-x-clip">
      {/* Apple Liquid Glass Spaced Blocks (Mobile Compact Stack, 2x3 Desktop Grid) */}
      <div className="relative py-12 sm:py-20 md:py-24 bg-gradient-to-br from-[#ECF1F8] via-[#F6F8FC] to-[#E6EEF7] overflow-hidden">
        {/* Ambient luminous orbs for Apple Liquid Glass refraction */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-16 w-96 h-96 rounded-full bg-sky-300/35 blur-3xl" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[36rem] h-80 rounded-full bg-indigo-200/35 blur-3xl" />
          <div className="absolute -bottom-24 -right-12 w-96 h-96 rounded-full bg-blue-200/35 blur-3xl" />
          <div className="absolute bottom-16 left-1/4 w-72 h-72 rounded-full bg-amber-100/45 blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-14">
            <p className="text-xs font-bold text-slate-600 mb-3 uppercase tracking-[0.2em]">
              {servicesText.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2144] tracking-tight leading-[1.3]">
              {servicesText.title}
            </h2>
            <p className="mt-3 sm:mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              {servicesText.desc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {servicesText.items.map((item, idx) => (
              <PracticeAreaCard key={item.id} item={item} idx={idx} />
            ))}
          </div>
        </div>
      </div>

      {/* Quy trình tiếp nhận & giải quyết vụ việc trên nền trắng tách biệt */}
      <div className="bg-white py-16 sm:py-20 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CaseWorkflowTimeline />
        </div>
      </div>
    </section>
  );
}
