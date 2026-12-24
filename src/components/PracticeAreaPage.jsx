import React, { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import { useLanguage } from '../context/LanguageContext';
import { getAllPracticeAreas, getPracticeAreaBySlug } from '../i18n/practiceAreas';
import { LEGAL_KNOWLEDGE } from '../i18n/legalKnowledge';
import { handleSpaLink, navigate, setDocumentMeta } from '../utils/router';

/**
 * Dedicated Practice Area page modeled on YKVN's executive editorial architecture:
 * full-bleed architectural hero + frosted callout, asymmetric 2-column overview/sidebar,
 * and a 3-column lower cool-grey reference band with mutually-exclusive accordions.
 */
export default function PracticeAreaPage({ slug }) {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';
  const area = getPracticeAreaBySlug(slug, locale);
  const allAreas = getAllPracticeAreas(locale);
  const [imgError, setImgError] = useState(false);
  const [openOtherId, setOpenOtherId] = useState(null);

  const firmName =
    locale === 'en' ? 'Vo Van Hoa — Civil Legal Research' : 'Võ Văn Hoà — Nghiên cứu Pháp lý Dân sự';

  const areaSlug = area?.slug || null;
  const areaTitle = area?.title || '';
  const areaShortDesc = area?.shortDesc || '';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setOpenOtherId(null);
  }, [areaSlug]);

  useEffect(() => {
    if (!areaSlug) return;
    setDocumentMeta({
      title: `${areaTitle} | ${firmName}`,
      description: areaShortDesc,
      canonicalPath: `/linh-vuc/${areaSlug}`,
    });
  }, [areaSlug, areaTitle, areaShortDesc, firmName]);

  if (!area) {
    return null;
  }

  const otherAreas = allAreas.filter((item) => item.id !== area.id);
  const knowledgeArticles = LEGAL_KNOWLEDGE[locale]?.articles || [];
  const relatedArticles = (area.relatedArticleIds || [])
    .map((id) => knowledgeArticles.find((article) => article.id === id))
    .filter(Boolean);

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
    <div className="min-h-screen bg-white dark:bg-[#0B1324] text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-900 overflow-x-clip">
      <Navbar />

      <main id="main-content" className="flex-grow">
        {/* 1. Full-bleed Architectural Hero Banner + Right-aligned Frosted Callout (YKVN style) */}
        <section className="relative w-full min-h-[240px] sm:min-h-[300px] lg:min-h-[360px] flex items-center overflow-hidden border-b border-slate-200/80 dark:border-white/10">
          <picture className="absolute inset-0 block w-full h-full">
            <source srcSet="/hero-bg-1600.webp" type="image/webp" />
            <img
              src="/hero-bg.jpg"
              alt={area.title}
              width="1600"
              height="900"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
          </picture>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0F2144]/40 via-[#0F2144]/20 to-[#0F2144]/35"
          />

          <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex justify-start md:justify-end">
            <div className="w-full md:max-w-[440px] bg-white/95 dark:bg-[#0B1324]/90 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_12px_36px_rgba(15,33,68,0.22)] p-5 sm:p-7 text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0F2144] dark:text-[#F0C16B] mb-2.5 ykvn-accent-block">
                {locale === 'en' ? 'CIVIL RESEARCH & DOSSIER PRACTICE' : 'LĨNH VỰC NGHIÊN CỨU & HỒ SƠ'}
              </p>
              <p className="font-serif italic text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed">
                “{area.shortDesc}”
              </p>
            </div>
          </div>
        </section>

        {/* Hairline Breadcrumb Bar */}
        <div className="bg-white dark:bg-[#0B1324] border-b border-slate-200/70 dark:border-white/10">
          <nav
            aria-label={locale === 'en' ? 'Breadcrumb' : 'Điều hướng phân cấp'}
            className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400"
          >
            <a
              href="/"
              onClick={(e) => handleSpaLink(e, '/')}
              className="hover:text-[#0F2144] dark:hover:text-white font-medium transition-colors"
            >
              {locale === 'en' ? 'Home' : 'Trang chủ'}
            </a>
            <span aria-hidden="true">/</span>
            <a
              href="/#linh-vuc"
              onClick={(e) => handleSpaLink(e, '/#linh-vuc')}
              className="hover:text-[#0F2144] dark:hover:text-white font-medium transition-colors"
            >
              {locale === 'en' ? 'Practice Areas' : 'Lĩnh vực nghiên cứu'}
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#0F2144] dark:text-white">{area.shortName}</span>
          </nav>
        </div>

        {/* 2. Asymmetric 2-Column Editorial Main Band (Left ~66% | Vertical Hairline | Right Sidebar ~34%) */}
        <section className="bg-white dark:bg-[#0B1324] py-10 sm:py-14 lg:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0">
            {/* Left Main Column */}
            <article className="lg:col-span-8 lg:pr-12 text-left">
              <h1 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-[#0F2144] dark:text-white font-serif tracking-tight leading-[1.2]">
                {area.title}
              </h1>

              <div className="mt-6 space-y-4 text-[15px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                {area.overview.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <h2 className="mt-9 mb-4 text-base sm:text-lg font-bold text-[#0F2144] dark:text-white">
                {locale === 'en'
                  ? 'Scope of legal research & dossier support includes:'
                  : 'Phạm vi nghiên cứu & hỗ trợ hồ sơ bao gồm:'}
              </h2>

              <ul className="space-y-3.5 text-[15px] text-slate-700 dark:text-slate-300 leading-[1.75]">
                {area.servicesList.map((serviceText, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 bg-[#9A4A08] dark:bg-[#F0C16B] mt-[0.65rem] shrink-0"
                    />
                    <span>{serviceText}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-9 pt-6 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleConsultClick}
                  className="min-h-[46px] px-7 py-3 rounded-full bg-[#0F2144] hover:bg-[#162A56] dark:bg-[#2F649B] dark:hover:bg-[#3A75B3] text-white text-sm font-semibold tracking-wide shadow-[0_8px_20px_rgba(15,33,68,0.16)] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{locale === 'en' ? 'Submit Inquiry' : 'Gửi thông tin trao đổi'}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <a
                  href="/bang-gia"
                  onClick={(e) => handleSpaLink(e, '/bang-gia')}
                  className="min-h-[46px] px-6 py-3 rounded-full bg-white hover:bg-slate-50 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] border border-[#0F2144]/20 dark:border-white/20 text-sm font-semibold text-[#0F2144] dark:text-white inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {locale === 'en' ? 'View Reference Fees' : 'Xem khung phí tham khảo'}
                </a>
              </div>
            </article>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 lg:border-l lg:border-slate-200/90 dark:lg:border-white/10 lg:pl-10 space-y-10 text-left">
              {/* Contact Block */}
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white uppercase tracking-wider mb-5 ykvn-accent-block">
                  {locale === 'en' ? 'Contact' : 'Liên Hệ'}
                </h2>
                <div className="flex items-start gap-4">
                  <a
                    href="/luat-su"
                    onClick={(e) => handleSpaLink(e, '/luat-su')}
                    className="shrink-0 block"
                    aria-label={locale === 'en' ? 'View Vo Van Hoa profile' : 'Xem hồ sơ Võ Văn Hoà'}
                  >
                    {imgError ? (
                      <div className="w-24 h-28 border border-slate-200/80 dark:border-white/15 bg-[#0F2144] text-white flex items-center justify-center font-serif text-xl font-bold tracking-wider select-none">
                        VH
                      </div>
                    ) : (
                      <picture className="block">
                        <source srcSet="/lawyer-vo-van-hoa.webp" type="image/webp" />
                        <img
                          src="/lawyer-vo-van-hoa.jpg"
                          alt={locale === 'en' ? 'Vo Van Hoa' : 'Võ Văn Hoà'}
                          width="96"
                          height="112"
                          loading="lazy"
                          decoding="async"
                          onError={() => setImgError(true)}
                          className="w-24 h-28 object-cover object-top border border-slate-200/80 dark:border-white/15 bg-slate-100"
                        />
                      </picture>
                    )}
                  </a>
                  <div className="min-w-0 text-sm space-y-1">
                    <a
                      href="/luat-su"
                      onClick={(e) => handleSpaLink(e, '/luat-su')}
                      className="font-bold text-[#0F2144] dark:text-white hover:underline underline-offset-4 block"
                    >
                      {locale === 'en' ? 'Vo Van Hoa' : 'Võ Văn Hoà'}
                    </a>
                    <p className="text-xs font-semibold text-[#1D4789] dark:text-[#7EB0E6]">
                      {locale === 'en' ? 'Trainee Lawyer' : 'Luật sư tập sự'}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {locale === 'en' ? 'HCMC • Dak Lak' : 'TP.HCM • Đắk Lắk'}
                    </p>
                    <div className="pt-2 space-y-1 text-xs">
                      <a
                        href="tel:0988886447"
                        className="block text-slate-700 dark:text-slate-300 hover:text-[#0F2144] dark:hover:text-white hover:underline tabular-nums"
                      >
                        {locale === 'en' ? 'T: +84 98.888.6447' : 'T: 098.888.6447'}
                      </a>
                      <a
                        href="mailto:hoa@hoabestrong.com"
                        className="block text-slate-700 dark:text-slate-300 hover:text-[#0F2144] dark:hover:text-white hover:underline break-all"
                      >
                        hoa@hoabestrong.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Related Resources Block */}
              <div className="pt-8 border-t border-slate-200/80 dark:border-white/10">
                <h2 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white uppercase tracking-wider mb-4 ykvn-accent-block">
                  {locale === 'en' ? 'Related Resources' : 'Tài Nguyên Liên Quan'}
                </h2>

                <a
                  href="/kien-thuc-phap-luat"
                  onClick={(e) => handleSpaLink(e, '/kien-thuc-phap-luat')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1D4789] hover:bg-[#0F2144] text-white text-xs font-semibold transition-colors"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                    <line x1="7" y1="7" x2="7.01" y2="7" />
                  </svg>
                  <span>{area.shortName}</span>
                </a>

                {relatedArticles.length > 0 && (
                  <ul className="mt-5 divide-y divide-slate-200/80 dark:divide-white/10">
                    {relatedArticles.map((article) => (
                      <li key={article.id} className="py-3.5 first:pt-2 last:pb-0">
                        <a
                          href={`/kien-thuc-phap-luat/${article.id}`}
                          onClick={(e) => handleSpaLink(e, `/kien-thuc-phap-luat/${article.id}`)}
                          className="group block"
                        >
                          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                            {article.date}
                          </span>
                          <span className="block text-sm font-semibold text-[#0F2144] dark:text-slate-100 group-hover:text-[#1D4789] dark:group-hover:text-[#7EB0E6] leading-snug transition-colors">
                            {article.displayTitle || article.title}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* 3. Lower 3-Column Cool-Grey Band (Legal Basis | 4-Step Process | Other Areas Accordion) */}
        <section className="bg-[#F4F6F9] dark:bg-[#0E182B] border-t border-slate-200/80 dark:border-white/10 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-0 lg:divide-x lg:divide-slate-300/70 dark:lg:divide-white/10 text-left">
            {/* Column 1: Legal Basis & Scope */}
            <div className="lg:pr-8">
              <h2 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white uppercase tracking-wider mb-5 ykvn-accent-block">
                {locale === 'en' ? 'Legal Basis & Scope' : 'Cơ Sở Pháp Lý & Phạm Vi'}
              </h2>
              <dl className="divide-y divide-slate-200/90 dark:divide-white/10 text-sm">
                <div className="py-3.5 first:pt-0">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    {locale === 'en' ? 'Governing Law' : 'Văn bản áp dụng'}
                  </dt>
                  <dd className="text-slate-800 dark:text-slate-200 leading-relaxed">{area.basis}</dd>
                </div>
                <div className="py-3.5">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    {locale === 'en' ? 'Key Deliverables' : 'Hồ sơ & Đầu ra'}
                  </dt>
                  <dd className="text-slate-800 dark:text-slate-200 leading-relaxed">{area.deliverables}</dd>
                </div>
                <div className="py-3.5 last:pb-0">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    {locale === 'en' ? 'Service Areas' : 'Địa bàn hỗ trợ'}
                  </dt>
                  <dd className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    {locale === 'en' ? 'Ho Chi Minh City • Dak Lak' : 'TP. Hồ Chí Minh • Đắk Lắk'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Column 2: 4-Step Dossier Process */}
            <div className="lg:px-8">
              <h2 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white uppercase tracking-wider mb-5 ykvn-accent-block">
                {locale === 'en' ? 'Dossier Process' : 'Quy Trình Xử Lý Hồ Sơ'}
              </h2>
              <ol className="divide-y divide-slate-200/90 dark:divide-white/10 text-sm">
                {area.steps.map((stepText, idx) => (
                  <li key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                    <span className="tabular-nums text-xs font-bold text-[#9A4A08] dark:text-[#F0C16B] mt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200 leading-relaxed">
                      {stepText}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Column 3: Mutually-Exclusive Accordion for Other Practice Areas */}
            <div className="lg:pl-8">
              <h2 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white uppercase tracking-wider mb-5 ykvn-accent-block">
                {locale === 'en' ? 'Other Practice Areas' : 'Các Lĩnh Vực Khác'}
              </h2>
              <div className="divide-y divide-slate-200/90 dark:divide-white/10 border-y border-slate-200/90 dark:border-white/10">
                {otherAreas.map((other) => {
                  const isOpen = openOtherId === other.id;
                  return (
                    <div key={other.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenOtherId(isOpen ? null : other.id)}
                        className="w-full py-3.5 flex items-center justify-between gap-3 text-left text-sm font-bold text-[#0F2144] dark:text-white hover:text-[#1D4789] dark:hover:text-[#7EB0E6] transition-colors cursor-pointer"
                      >
                        <span>{other.shortName}</span>
                        <svg
                          className={`w-4 h-4 text-[#9A4A08] dark:text-[#F0C16B] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                      {isOpen && (
                        <div className="pb-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          <p>{other.shortDesc}</p>
                          <a
                            href={`/linh-vuc/${other.slug}`}
                            onClick={(e) => handleSpaLink(e, `/linh-vuc/${other.slug}`)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4789] dark:text-[#7EB0E6] hover:underline underline-offset-4"
                          >
                            <span>{locale === 'en' ? 'View details' : 'Xem chi tiết'}</span>
                            <span aria-hidden="true">→</span>
                          </a>
                        </div>
                      )}
                    </div>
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
