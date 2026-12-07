import React, { useEffect } from 'react';
import {
  BriefcaseIcon,
  FileTextIcon,
  HeartHandshakeIcon,
  LandmarkIcon,
  ScaleIcon,
  ShieldCheckIcon,
} from './Icons';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import { useLanguage } from '../context/LanguageContext';
import { getAllPracticeAreas, getPracticeAreaBySlug } from '../i18n/practiceAreas';
import { getFormNicheForPractice } from '../i18n/legalForms';
import { handleSpaLink, navigate, setDocumentMeta } from '../utils/router';
import FormPromoCallout from './FormPromoCallout';

const ICON_MAP = {
  litigation: ScaleIcon,
  'real-estate': LandmarkIcon,
  inheritance: FileTextIcon,
  contract: BriefcaseIcon,
  family: HeartHandshakeIcon,
  tort: ShieldCheckIcon,
};

/**
 * Dedicated Practice Area page inspired by lfg.vn's overview + numbered services structure in Apple Liquid Glass.
 */
export default function PracticeAreaPage({ slug }) {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';
  const area = getPracticeAreaBySlug(slug, locale);
  const allAreas = getAllPracticeAreas(locale);
  const firmName =
    locale === 'en' ? 'Hoa Quyen Law Firm LLC' : 'Công ty Luật TNHH Hoà Quyên';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!area) return;
    setDocumentMeta({
      title: `${area.title} | ${firmName}`,
      description: area.shortDesc,
      canonicalPath: `/linh-vuc/${area.slug}`,
    });
  }, [area, firmName]);

  if (!area) {
    return null;
  }

  const otherAreas = allAreas.filter((item) => item.id !== area.id);

  const handleConsultClick = () => {
    try {
      sessionStorage.setItem(
        'hp_prefill_service',
        JSON.stringify({ label: area.title, fee: '' })
      );
      sessionStorage.setItem('hp_prefill_source', `linh_vuc:${area.id}`);
    } catch {
      // Ignore storage errors in restricted contexts
    }
    navigate('/lien-he');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-900 overflow-x-clip">
      <Navbar />

      <main id="main-content" className="flex-grow">
        {/* 1. LFG-style 2-column Overview Band elevated with Apple Liquid Glass */}
        <section className="relative bg-gradient-to-br from-[#ECF1F8] via-[#F6F8FC] to-[#E6EEF7] dark:from-[#0B1324] dark:via-[#0F1B33] dark:to-[#0C1629] border-b border-slate-200/80 dark:border-white/10 py-10 sm:py-16 lg:py-20 overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -left-16 w-96 h-96 rounded-full bg-sky-300/35 dark:bg-sky-500/15 blur-3xl" />
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[36rem] h-80 rounded-full bg-indigo-200/35 dark:bg-indigo-500/15 blur-3xl" />
            <div className="absolute -bottom-24 -right-12 w-96 h-96 rounded-full bg-blue-200/35 dark:bg-blue-500/15 blur-3xl" />
            <div className="absolute bottom-12 left-1/4 w-72 h-72 rounded-full bg-amber-100/40 dark:bg-amber-400/10 blur-3xl" />
          </div>

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav
              aria-label={locale === 'en' ? 'Breadcrumb' : 'Điều hướng phân cấp'}
              className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-6 sm:mb-8"
            >
              <a
                href="/"
                onClick={(e) => handleSpaLink(e, '/')}
                className="hover:text-[#0F2144] font-medium transition-colors"
              >
                {locale === 'en' ? 'Home' : 'Trang chủ'}
              </a>
              <span aria-hidden="true">/</span>
              <a
                href="/#linh-vuc"
                onClick={(e) => handleSpaLink(e, '/#linh-vuc')}
                className="hover:text-[#0F2144] font-medium transition-colors"
              >
                {locale === 'en' ? 'Practice Areas' : 'Lĩnh vực hành nghề'}
              </a>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#0F2144]">{area.shortName}</span>
            </nav>

            <div className="max-w-3xl text-left">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-600 mb-3 ykvn-accent-block">
                  {locale === 'en' ? 'PRACTICE & DISPUTE ADVISORY' : 'LĨNH VỰC HOẠT ĐỘNG'}
                </p>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2144] font-serif tracking-tight leading-[1.22]">
                  {area.title}
                </h1>

                <div className="mt-5 space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {area.overview.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={handleConsultClick}
                    className="min-h-[46px] px-7 py-3 rounded-full bg-[#0F2144] hover:bg-[#162A56] text-white text-sm font-semibold tracking-wide shadow-[0_10px_24px_rgba(15,33,68,0.2)] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {locale === 'en' ? 'Consult Now' : 'Liên hệ ngay'}
                  </button>
                  <a
                    href="/bang-gia"
                    onClick={(e) => handleSpaLink(e, '/bang-gia')}
                    className="min-h-[46px] px-6 py-3 rounded-full bg-white/80 hover:bg-white dark:bg-white/[0.1] dark:hover:bg-white/[0.18] border border-white/95 dark:border-white/25 dark:hover:border-white/40 shadow-sm text-sm font-semibold text-[#0F2144] dark:text-white inline-flex items-center justify-center gap-2 transition-all"
                  >
                    <span>
                      {locale === 'en' ? 'View Reference Fee Schedule' : 'Xem bảng giá tham khảo'}
                    </span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
          </div>
        </section>

        {/* 2. Centerpiece Section (matching lfg.vn "Bao gồm các dịch vụ") */}
        <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-600 mb-2">
                {locale === 'en' ? 'DETAILED LEGAL SUPPORT' : 'PHẠM VI DỊCH VỤ PHÁP LÝ'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2144] font-serif tracking-tight">
                {locale === 'en' ? 'Scope of Legal Services' : 'Bao gồm các dịch vụ'}
              </h2>
            </div>

            <ol className="space-y-4">
              {area.servicesList.map((serviceText, idx) => (
                <li
                  key={idx}
                  className="rounded-2xl bg-[#FAF9F6] border border-slate-200/90 p-5 sm:p-6 flex items-start gap-4 text-left hover:border-[#0F2144]/30 transition-colors"
                >
                  <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0F2144] text-white tabular-nums text-xs sm:text-sm font-bold flex items-center justify-center shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed pt-0.5">
                    {serviceText}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-10">
              <FormPromoCallout
                nicheId={getFormNicheForPractice(area.id).id}
                source={`practice_${area.id}`}
              />
            </div>
          </div>
        </section>

        {/* 3. Other 5 Practice Areas */}
        <section className="py-14 sm:py-16 bg-[#F5F5F7]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-left">
              <h2 className="text-lg sm:text-xl font-bold text-[#0F2144] font-serif mb-5">
                {locale === 'en' ? 'Other Core Practice Areas' : 'Các lĩnh vực hành nghề khác'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {otherAreas.map((other) => {
                  const OtherIcon = ICON_MAP[other.id] || ScaleIcon;
                  return (
                    <a
                      key={other.id}
                      href={`/linh-vuc/${other.slug}`}
                      onClick={(e) => handleSpaLink(e, `/linh-vuc/${other.slug}`)}
                      className="group rounded-2xl bg-white hover:bg-[#0F2144] dark:bg-[#132038] dark:hover:bg-[#2F649B] border border-slate-200/80 hover:border-[#0F2144] dark:border-white/10 dark:hover:border-[#3A75B3] p-4 flex items-center gap-3.5 shadow-sm transition-all"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#0F2144]/5 group-hover:bg-white/10 dark:bg-white/[0.08] dark:group-hover:bg-white/15 text-[#0F2144] dark:text-[#7EB0E6] group-hover:text-amber-300 flex items-center justify-center shrink-0 transition-colors">
                        <OtherIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="block tabular-nums text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-slate-300">
                          {other.num}
                        </span>
                        <span className="block text-sm font-bold text-[#0F2144] dark:text-white group-hover:text-white truncate transition-colors">
                          {other.shortName}
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
