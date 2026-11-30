import React, { useEffect } from 'react';
import {
  BriefcaseIcon,
  FileTextIcon,
  HeartHandshakeIcon,
  LandmarkIcon,
  PhoneIcon,
  ScaleIcon,
  ShieldCheckIcon,
} from './Icons';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import { useLanguage } from '../context/LanguageContext';
import { getAllPracticeAreas, getPracticeAreaBySlug } from '../i18n/practiceAreas';
import { LEGAL_KNOWLEDGE } from '../i18n/legalKnowledge';
import { handleSpaLink, navigate, setDocumentMeta } from '../utils/router';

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
    locale === 'en' ? 'Hoa & Associates Law Firm LLC' : 'Công ty Luật TNHH Hoà và Cộng sự';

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

  const Icon = ICON_MAP[area.id] || ScaleIcon;
  const articles = LEGAL_KNOWLEDGE[locale]?.articles || LEGAL_KNOWLEDGE.vi.articles;
  const relatedArticles = (area.relatedArticleIds || [])
    .map((id) => articles.find((article) => article.id === id))
    .filter(Boolean);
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
        <section className="relative bg-gradient-to-br from-[#ECF1F8] via-[#F6F8FC] to-[#E6EEF7] border-b border-slate-200/80 py-10 sm:py-16 lg:py-20 overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -left-16 w-96 h-96 rounded-full bg-sky-300/35 blur-3xl" />
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[36rem] h-80 rounded-full bg-indigo-200/35 blur-3xl" />
            <div className="absolute -bottom-24 -right-12 w-96 h-96 rounded-full bg-blue-200/35 blur-3xl" />
            <div className="absolute bottom-12 left-1/4 w-72 h-72 rounded-full bg-amber-100/40 blur-3xl" />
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

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Column: Apple Liquid Glass Practice Dossier Summary */}
              <aside className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-[26px] bg-white/60 backdrop-blur-2xl backdrop-saturate-150 p-6 sm:p-8 border border-white/85 shadow-[0_18px_48px_rgba(15,33,68,0.08),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(15,33,68,0.05)] text-left space-y-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/65 via-white/15 to-sky-100/20"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/80 backdrop-blur-md border border-white/95 shadow-[0_6px_18px_rgba(15,33,68,0.08)] text-[#0F2144] flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-white/95 shadow-sm tabular-nums text-xs font-bold uppercase tracking-wider text-[#0F2144]">
                      {locale === 'en' ? `Practice ${area.num}` : `Lĩnh vực ${area.num}`}
                    </span>
                  </div>

                  <div className="relative z-10 space-y-4">
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        {locale === 'en' ? 'Applicable Legal Framework' : 'Căn cứ pháp lý áp dụng'}
                      </span>
                      <p className="text-sm text-slate-800 leading-relaxed font-medium">
                        {area.basis}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/80">
                      <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        {locale === 'en' ? 'Client Deliverable' : 'Giá trị bàn giao cam kết'}
                      </span>
                      <p className="text-sm text-slate-800 leading-relaxed">
                        {area.deliverables}
                      </p>
                    </div>
                  </div>

                  <a
                    href="/luat-su"
                    onClick={(e) => handleSpaLink(e, '/luat-su')}
                    className="relative z-10 flex items-center gap-3 p-3 rounded-2xl bg-white/75 hover:bg-white border border-white/90 shadow-sm transition-all group"
                  >
                    <picture className="shrink-0">
                      <source srcSet="/lawyer-vo-van-hoa.webp" type="image/webp" />
                      <img
                        src="/lawyer-vo-van-hoa.jpg"
                        alt={locale === 'en' ? 'Attorney Vo Van Hoa' : 'Luật sư Võ Văn Hoà'}
                        width="44"
                        height="44"
                        className="w-11 h-11 rounded-xl object-cover object-top border border-slate-200"
                      />
                    </picture>
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-600">
                        {locale === 'en' ? 'Lead Practice Partner' : 'Phụ trách chuyên môn'}
                      </span>
                      <span className="block text-sm font-bold text-[#0F2144] group-hover:text-amber-700 transition-colors truncate">
                        {locale === 'en' ? 'Attorney Vo Van Hoa' : 'Luật sư Võ Văn Hoà'}
                      </span>
                    </div>
                  </a>
                </div>
              </aside>

              {/* Right Column: Title, Editorial Overview & Direct CTAs */}
              <div className="lg:col-span-7 text-left">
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
                    className="min-h-[46px] px-6 py-3 rounded-full bg-white/80 hover:bg-white border border-white/95 shadow-sm text-sm font-semibold text-[#0F2144] inline-flex items-center justify-center gap-2 transition-all"
                  >
                    <span>
                      {locale === 'en' ? 'View Reference Fee Schedule' : 'Xem bảng giá tham khảo'}
                    </span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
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
          </div>
        </section>

        {/* 3. 4-Step Execution Workflow tailored to this Practice Area */}
        <section className="py-14 sm:py-16 bg-[#FAF9F6] border-b border-slate-200/80">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-600 mb-2">
                {locale === 'en' ? 'WORKFLOW' : 'LỘ TRÌNH THỤ LÝ'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2144] font-serif tracking-tight">
                {locale === 'en'
                  ? '4-Stage Case Resolution Roadmap'
                  : 'Quy trình triển khai 4 bước'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {(area.steps || []).map((stepText, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-sm text-left"
                >
                  <span className="inline-block text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
                    {locale === 'en' ? `Stage 0${idx + 1}` : `Giai đoạn 0${idx + 1}`}
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed">{stepText}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Related Legal Knowledge Articles */}
        {relatedArticles.length > 0 && (
          <section className="py-14 sm:py-16 bg-white border-b border-slate-200/80">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8 text-left">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-600 mb-2">
                    {locale === 'en' ? 'FURTHER READING' : 'PHÂN TÍCH PHÁP LÝ LIÊN QUAN'}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F2144] font-serif tracking-tight">
                    {locale === 'en' ? 'Related Practice Insights' : 'Bài viết chuyên sâu cùng lĩnh vực'}
                  </h2>
                </div>
                <a
                  href="/kien-thuc-phap-luat"
                  onClick={(e) => handleSpaLink(e, '/kien-thuc-phap-luat')}
                  className="text-xs sm:text-sm font-semibold text-[#0F2144] hover:text-amber-700 transition-colors"
                >
                  {locale === 'en' ? 'View all articles →' : 'Xem toàn bộ bài viết →'}
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {relatedArticles.map((article) => (
                  <a
                    key={article.id}
                    href={`/kien-thuc-phap-luat/${article.id}`}
                    onClick={(e) => handleSpaLink(e, `/kien-thuc-phap-luat/${article.id}`)}
                    className="group rounded-2xl bg-[#FAF9F6] hover:bg-white border border-slate-200/90 hover:border-[#0F2144]/35 hover:shadow-md p-6 text-left flex flex-col justify-between transition-all"
                  >
                    <div>
                      <span className="inline-block text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
                        {article.badge}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F2144] group-hover:text-amber-700 leading-snug transition-colors">
                        {article.displayTitle || article.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-2">
                        {article.summary}
                      </p>
                    </div>
                    <span className="mt-4 text-xs font-bold text-[#0F2144] inline-flex items-center gap-1">
                      <span>{locale === 'en' ? 'Read analysis' : 'Đọc phân tích'}</span>
                      <span aria-hidden="true" className="group-hover:translate-x-1 transition-transform">
                        →
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Bottom CTA ("Liên hệ ngay") & Other 5 Practice Areas */}
        <section className="py-14 sm:py-16 bg-[#F5F5F7]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="rounded-[24px] bg-[#0F2144] text-white p-7 sm:p-10 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-left">
              <div className="max-w-xl">
                <span className="block text-xs font-bold uppercase tracking-[0.2em] text-amber-300 mb-2">
                  {locale === 'en' ? 'CONFIDENTIAL INTAKE • ART. 25 LAW ON LAWYERS' : 'BẢO MẬT TUYỆT ĐỐI • ĐIỀU 25 LUẬT LUẬT SƯ'}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-serif tracking-tight">
                  {locale === 'en'
                    ? `Need Legal Assistance With ${area.shortName}?`
                    : `Quý khách cần Luật sư tư vấn về ${area.shortName}?`}
                </h2>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  {locale === 'en'
                    ? 'Send a preliminary summary directly to Managing Partner Vo Van Hoa or call our 24/7 Hotline.'
                    : 'Gửi tóm tắt vụ việc trực tiếp tới Luật sư Võ Văn Hoà hoặc liên hệ Hotline 24/7 để được định hướng pháp lý kịp thời.'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleConsultClick}
                  className="min-h-[46px] px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
                >
                  {locale === 'en' ? 'Contact Now' : 'Liên hệ ngay'}
                </button>
                <a
                  href="tel:0988886447"
                  className="min-h-[46px] px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <PhoneIcon className="w-4 h-4 text-amber-300" />
                  <span>{locale === 'en' ? '+84 98.888.6447' : '098.888.6447'}</span>
                </a>
              </div>
            </div>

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
                      className="group rounded-2xl bg-white hover:bg-[#0F2144] border border-slate-200/80 hover:border-[#0F2144] p-4 flex items-center gap-3.5 shadow-sm transition-all"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#0F2144]/5 group-hover:bg-white/10 text-[#0F2144] group-hover:text-amber-300 flex items-center justify-center shrink-0 transition-colors">
                        <OtherIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="block tabular-nums text-xs font-bold text-slate-600 group-hover:text-slate-300">
                          {other.num}
                        </span>
                        <span className="block text-sm font-bold text-[#0F2144] group-hover:text-white truncate transition-colors">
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
