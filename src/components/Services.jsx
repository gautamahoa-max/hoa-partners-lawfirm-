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

function PracticeAreaCard({ item, isLeft }) {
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
        className="block h-full rounded-[24px] md:rounded-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2144] dark:focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B1324]"
      >
        <article className="group relative h-full overflow-hidden rounded-[24px] md:rounded-[28px] bg-white/55 hover:bg-white/70 dark:bg-[#132038]/75 dark:hover:bg-[#182947]/85 backdrop-blur-2xl backdrop-saturate-150 p-5 md:p-7 border border-white/80 dark:border-white/[0.12] shadow-[0_16px_44px_rgba(15,33,68,0.08),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(15,33,68,0.05)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.12)] hover:shadow-[0_24px_56px_rgba(15,33,68,0.12),inset_0_1px_1px_rgba(255,255,255,1)] dark:hover:shadow-[0_24px_56px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.18)] hover:-translate-y-1 flex flex-col justify-center text-left transition-all duration-300">
          {/* Specular Liquid Glass sheen & top-rim refraction */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/65 via-white/15 to-sky-100/20 dark:from-white/[0.08] dark:via-white/[0.02] dark:to-sky-400/[0.05]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white dark:via-white/30 to-transparent"
          />

          <div className="relative z-10 flex items-center md:flex-col md:items-start gap-3 md:gap-5">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/75 dark:bg-white/[0.08] backdrop-blur-md border border-white/90 dark:border-white/15 shadow-[0_6px_18px_rgba(15,33,68,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)] dark:shadow-[0_6px_18px_rgba(0,0,0,0.3)] text-[#0F2144] dark:text-[#7EB0E6] flex items-center justify-center shrink-0 group-hover:bg-white dark:group-hover:bg-white/[0.14] group-hover:scale-[1.03] transition-all duration-300">
              <Icon className="w-[18px] h-[18px] md:w-5 md:h-5" />
            </div>

            <h3 className="text-base sm:text-lg md:text-xl font-bold text-[#0F2144] dark:text-white group-hover:text-amber-700 dark:group-hover:text-[#7EB0E6] leading-snug tracking-tight transition-colors">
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
    <section id="linh-vuc" className="border-b border-slate-200/80 dark:border-white/10 overflow-x-clip">
      {/* Apple Liquid Glass Spaced Blocks (Mobile Compact Stack, 2x3 Desktop Grid) */}
      <div className="relative py-12 sm:py-20 md:py-24 bg-gradient-to-br from-[#ECF1F8] via-[#F6F8FC] to-[#E6EEF7] dark:from-[#0B1324] dark:via-[#0F1B33] dark:to-[#0C1629] overflow-hidden">
        {/* Ambient luminous orbs for Apple Liquid Glass refraction */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -left-16 w-96 h-96 rounded-full bg-sky-300/35 dark:bg-sky-500/15 blur-3xl" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[36rem] h-80 rounded-full bg-indigo-200/35 dark:bg-indigo-500/15 blur-3xl" />
          <div className="absolute -bottom-24 -right-12 w-96 h-96 rounded-full bg-blue-200/35 dark:bg-blue-500/15 blur-3xl" />
          <div className="absolute bottom-16 left-1/4 w-72 h-72 rounded-full bg-amber-100/45 dark:bg-amber-400/10 blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-14">
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-3 uppercase tracking-[0.2em]">
              {servicesText.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2144] dark:text-white tracking-tight leading-[1.3]">
              {servicesText.title}
            </h2>
            <p className="mt-3 sm:mt-3.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {servicesText.desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
            {servicesText.items.map((item, idx) => (
              <PracticeAreaCard key={item.id} item={item} isLeft={idx % 2 === 0} />
            ))}
          </div>
        </div>
      </div>

      {/* Quy trình tiếp nhận & giải quyết vụ việc trên nền trắng/navy tách biệt */}
      <div className="bg-white dark:bg-[#0B1324] py-16 sm:py-20 border-t border-slate-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CaseWorkflowTimeline />
        </div>
      </div>
    </section>
  );
}
