import React from 'react';
import {
  BriefcaseIcon,
  FileTextIcon,
  HeartHandshakeIcon,
  LandmarkIcon,
  ScaleIcon,
  ShieldCheckIcon,
} from './Icons';
import { useLanguage } from '../context/LanguageContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { getPracticeAreaPath } from '../i18n/practiceAreas';
import { handleSpaLink } from '../utils/router';
import CaseWorkflowTimeline from './CaseWorkflowTimeline';

const ICON_MAP = {
  litigation: ScaleIcon,
  'real-estate': LandmarkIcon,
  inheritance: FileTextIcon,
  contract: BriefcaseIcon,
  family: HeartHandshakeIcon,
  tort: ShieldCheckIcon,
};

function PracticeAreaCard({ item, isLeft, locale }) {
  const Icon = ICON_MAP[item.id] || ScaleIcon;
  const [cardRef, isVisible] = useScrollReveal({ rootMargin: '0px 0px -40px 0px' });
  const href = getPracticeAreaPath(item.id);

  return (
    <div
      ref={cardRef}
      className={`h-full transition-all duration-700 ease-out transform motion-reduce:transition-none ${
        !isLeft ? 'md:delay-100 motion-reduce:delay-0' : ''
      } ${
        isVisible
          ? 'opacity-100 translate-y-0 md:translate-x-0 scale-100'
          : `opacity-0 translate-y-8 scale-[0.98] ${isLeft ? 'md:-translate-x-8' : 'md:translate-x-8'}`
      }`}
    >
      <a
        href={href}
        onClick={(e) => handleSpaLink(e, href)}
        className="block h-full rounded-[24px] md:rounded-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2144] focus-visible:ring-offset-2"
      >
        <article className="group relative h-full overflow-hidden rounded-[24px] md:rounded-[28px] bg-white/55 hover:bg-white/70 backdrop-blur-2xl backdrop-saturate-150 p-5 md:p-8 border border-white/80 shadow-[0_16px_44px_rgba(15,33,68,0.08),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(15,33,68,0.05)] hover:shadow-[0_24px_56px_rgba(15,33,68,0.12),inset_0_1px_1px_rgba(255,255,255,1)] hover:-translate-y-1 flex flex-col text-left transition-all duration-300">
          {/* Specular Liquid Glass sheen & top-rim refraction */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/65 via-white/15 to-sky-100/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
          />

          <div className="relative z-10 grid grid-cols-[auto_1fr_auto] md:grid-cols-[1fr_auto] items-start gap-x-3 md:gap-x-4 gap-y-2 md:gap-y-5">
            <div className="col-start-1 row-start-1 w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_6px_18px_rgba(15,33,68,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)] text-[#0F2144] flex items-center justify-center shrink-0 group-hover:bg-white group-hover:scale-[1.03] transition-all duration-300">
              <Icon className="w-[18px] h-[18px] md:w-5 md:h-5" />
            </div>

            <h3 className="col-start-2 row-start-1 md:col-[1/-1] md:row-start-2 self-center md:self-auto text-base sm:text-lg md:text-xl font-bold text-[#0F2144] leading-snug tracking-tight">
              {item.title}
            </h3>

            <span className="col-start-3 row-start-1 md:col-start-2 md:row-start-1 justify-self-end inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-white/65 backdrop-blur-md border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_8px_rgba(15,33,68,0.05)] tabular-nums text-xs font-bold text-[#0F2144]/80">
              {item.num}
            </span>
          </div>

          <p className="relative z-10 mt-3 md:mt-2.5 text-sm text-slate-700 leading-relaxed">
            {item.shortDesc}
          </p>

          <div className="relative z-10 mt-auto pt-4 flex items-center gap-1.5 text-xs font-bold text-[#0F2144] group-hover:text-amber-700 transition-colors">
            <span>{locale === 'en' ? 'Explore services' : 'Xem chi tiết dịch vụ'}</span>
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </div>
        </article>
      </a>
    </div>
  );
}

export default function Services() {
  const { lang, t } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
            {servicesText.items.map((item, idx) => (
              <PracticeAreaCard key={item.id} item={item} isLeft={idx % 2 === 0} locale={locale} />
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
