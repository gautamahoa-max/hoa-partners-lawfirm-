import React, { useEffect, useMemo, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import { ArrowRightIcon, CheckCircleIcon, ShieldCheckIcon } from './Icons';
import { useLanguage } from '../context/LanguageContext';
import { buildShopeeUrl, FORM_NICHE_SLUGS, LEGAL_FORM_NICHES } from '../i18n/legalForms';
import { handleSpaLink } from '../utils/router';

export default function LegalFormsPage({ initialNiche = null }) {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';

  const [activeNiche, setActiveNiche] = useState(
    initialNiche && FORM_NICHE_SLUGS.has(initialNiche) ? initialNiche : 'all'
  );

  useEffect(() => {
    setActiveNiche(initialNiche && FORM_NICHE_SLUGS.has(initialNiche) ? initialNiche : 'all');
  }, [initialNiche]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [initialNiche]);

  const visibleNiches = useMemo(() => {
    if (activeNiche === 'all') return LEGAL_FORM_NICHES;
    return LEGAL_FORM_NICHES.filter((niche) => niche.id === activeNiche);
  }, [activeNiche]);

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0B1324] text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-900 dark:selection:bg-sky-900/60 dark:selection:text-sky-100 overflow-x-hidden">
      <Navbar />

      <main id="main-content" className="flex-grow">
        {/* Editorial Header Band */}
        <section className="bg-[#FAF9F6] dark:bg-[#0B1324] border-b border-slate-200/80 dark:border-white/10 py-12 sm:py-16 text-left">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-300 mb-3 ykvn-accent-block">
                {locale === 'en'
                  ? 'PRINTED REFERENCE FORMS • SHOPEE STORE'
                  : 'ẤN PHẨM BIỂU MẪU IN SẴN • GIAN HÀNG SHOPEE'}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2144] dark:text-white font-serif tracking-tight leading-[1.2]">
                {locale === 'en'
                  ? 'Standardized Printed Legal Forms & Checklists'
                  : 'Biểu mẫu Pháp luật In sẵn & Checklist Điền Hồ sơ'}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {locale === 'en'
                  ? 'Free filing checklists plus 100% physical A4 80gsm & carbonless stationery packs shipped nationwide in privacy-sealed pouches via individual Shopee storefront (haichurong1712). No digital files are sold.'
                  : 'Tra cứu checklist kiểm tra hồ sơ miễn phí và đặt bộ ấn phẩm giấy A4 80gsm / sổ carbon 2–3 liên giao hàng vật lý toàn quốc qua gian hàng cá nhân Shopee (haichurong1712). Đóng gói kín đáo, kèm tờ hướng dẫn điền từng ô.'}
              </p>

              <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <a
                  href={buildShopeeUrl({ campaign: 'bieu_mau_hero', content: activeNiche })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-7 py-3 rounded-full bg-[#0F2144] hover:bg-[#162A56] dark:bg-[#2F649B] dark:hover:bg-[#3A75B3] text-white text-sm font-semibold shadow-[0_8px_24px_rgba(15,33,68,0.16)] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
                >
                  <span>{locale === 'en' ? 'Visit Shopee Storefront' : 'Mở gian hàng Shopee'}</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  href="#danh-muc-bieu-mau"
                  className="min-h-[46px] px-6 py-3 rounded-full bg-white/90 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-slate-300 dark:border-white/20 text-[#0F2144] dark:text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all"
                >
                  <span>{locale === 'en' ? 'Browse 3 Form Groups' : 'Xem 3 nhóm biểu mẫu'}</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Pill Filter Bar matching FeeSchedulePage */}
        <section className="bg-white dark:bg-[#0F172A] border-b border-slate-200/80 dark:border-white/10 py-5 text-left">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveNiche('all')}
                aria-pressed={activeNiche === 'all'}
                className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold border transition-all active:scale-[0.98] cursor-pointer ${
                  activeNiche === 'all'
                    ? 'bg-[#0F2144] dark:bg-[#2F649B] text-white border-[#0F2144] dark:border-[#2F649B] shadow-sm'
                    : 'bg-[#F5F5F7] dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 border-transparent hover:bg-slate-200/80 dark:hover:bg-white/[0.12]'
                }`}
              >
                {locale === 'en' ? 'All Categories (3)' : 'Tất cả (3 nhóm)'}
              </button>

              {LEGAL_FORM_NICHES.map((niche) => {
                const active = activeNiche === niche.id;
                return (
                  <button
                    key={niche.id}
                    type="button"
                    onClick={() => setActiveNiche(niche.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold border transition-all active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'bg-[#0F2144] dark:bg-[#2F649B] text-white border-[#0F2144] dark:border-[#2F649B] shadow-sm'
                        : 'bg-[#F5F5F7] dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 border-transparent hover:bg-slate-200/80 dark:hover:bg-white/[0.12]'
                    }`}
                  >
                    {niche[locale].tabLabel}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {locale === 'en'
                ? 'Category: Stationery / Notebooks & Paper • Physical Ship'
                : 'Ngành VPP / Sổ tay & Giấy • Giao hàng vật lý 100%'}
            </span>
          </div>
        </section>

        {/* Niche Sections */}
        <section id="danh-muc-bieu-mau" className="py-10 sm:py-14 bg-[#F5F5F7] dark:bg-[#0B1324] text-left">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
            {visibleNiches.map((niche) => {
              const data = niche[locale];
              return (
                <article
                  key={niche.id}
                  id={niche.id}
                  className="rounded-[28px] bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 lg:p-10 shadow-[0_6px_30px_rgba(15,33,68,0.05)] scroll-mt-24"
                >
                  {/* Niche Header */}
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/10">
                    <div className="max-w-3xl">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-[0.14em] bg-[#EEF3FA] dark:bg-[#1A2942] text-[#0F2144] dark:text-[#7EB0E6] border border-[#0F2144]/10 dark:border-white/10 mb-3">
                        {niche.num} • {data.badge}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2144] dark:text-white font-serif tracking-tight">
                        {data.title}
                      </h2>
                      <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                        {data.summary}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <span className="inline-flex items-center px-4 py-2 rounded-full bg-[#FAF9F6] dark:bg-[#132038] border border-slate-200/90 dark:border-white/15 text-xs sm:text-sm font-bold tabular-nums text-[#9A4A08] dark:text-[#F0C16B]">
                        {data.priceRange}
                      </span>
                    </div>
                  </div>

                  {/* Free Checklist Panel */}
                  <div className="mt-6 rounded-[22px] bg-[#FAF9F6] dark:bg-[#111C33] border border-slate-200/80 dark:border-white/10 p-5 sm:p-6">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white mb-4 flex items-center gap-2">
                      <CheckCircleIcon className="w-5 h-5 text-[#9A4A08] dark:text-[#F0C16B] shrink-0" />
                      <span>{data.checklistTitle}</span>
                    </h3>
                    <ol className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {data.checklist.map((step, idx) => (
                        <li
                          key={idx}
                          className="rounded-xl bg-white dark:bg-[#16233B] border border-slate-200/70 dark:border-white/10 p-3.5 flex items-start gap-3"
                        >
                          <span className="w-7 h-7 rounded-lg bg-[#0F2144] dark:bg-[#2F649B] text-white text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {step}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* 3 Physical Combo Tiers */}
                  <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-5">
                    {data.tiers.map((tier) => (
                      <div
                        key={tier.id}
                        className={`rounded-[24px] p-5 sm:p-6 flex flex-col justify-between transition-all ${
                          tier.highlight
                            ? 'bg-[#FAF9F6] dark:bg-[#132038] border-2 border-[#9A4A08]/45 dark:border-[#F0C16B]/45 shadow-[0_8px_28px_rgba(154,74,8,0.08)]'
                            : 'bg-[#F8FAFC] dark:bg-[#132038]/80 border border-slate-200/90 dark:border-white/10'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                tier.highlight
                                  ? 'bg-[#9A4A08] dark:bg-[#F0C16B] text-white dark:text-[#0B1324]'
                                  : 'bg-white dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                              }`}
                            >
                              {tier.badge}
                            </span>
                          </div>

                          <h4 className="text-base sm:text-lg font-bold text-[#0F2144] dark:text-white leading-snug">
                            {tier.name}
                          </h4>

                          <div className="mt-2.5 pb-4 border-b border-slate-200/80 dark:border-white/10 flex items-baseline gap-1.5">
                            <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#0F2144] dark:text-white">
                              {tier.price}
                            </span>
                            <span className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                              {tier.currency}
                            </span>
                          </div>

                          <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {tier.items.map((item, itemIdx) => (
                              <li key={itemIdx} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#9A4A08] dark:bg-[#F0C16B] shrink-0"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-6 pt-2">
                          <a
                            href={buildShopeeUrl({ campaign: niche.id, content: tier.id })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`w-full min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
                              tier.highlight
                                ? 'bg-[#0F2144] hover:bg-[#162A56] dark:bg-[#2F649B] dark:hover:bg-[#3A75B3] text-white shadow-sm'
                                : 'bg-white hover:bg-[#0F2144] dark:bg-white/[0.08] dark:hover:bg-[#2F649B] border border-slate-300 dark:border-white/20 text-[#0F2144] hover:text-white dark:text-white'
                            }`}
                          >
                            <span>{tier.ctaLabel}</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Compliance & Scope Notice Band */}
        <section className="bg-white dark:bg-[#0F172A] border-t border-slate-200/80 dark:border-white/10 py-10 sm:py-12 text-left">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[22px] bg-[#FAF9F6] dark:bg-[#111C33] border border-slate-200/90 dark:border-white/10 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-3xl">
                <div className="w-10 h-10 rounded-xl bg-[#0F2144]/10 dark:bg-white/10 text-[#0F2144] dark:text-[#7EB0E6] flex items-center justify-center shrink-0">
                  <ShieldCheckIcon className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white">
                    {locale === 'en'
                      ? 'Reference Stationery Scope & Individual Seller Separation'
                      : 'Phạm vi ấn phẩm tham khảo & Tách bạch gian hàng cá nhân'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {locale === 'en'
                      ? 'Shopee storefront haichurong1712 operates solely as an individual stationery shop shipping printed paper packs and carbonless books with technical filling notes — it does not sell digital files or practice law. For contested property, family, or litigation dossiers requiring bespoke legal review, please schedule a consultation separately.'
                      : 'Gian hàng cá nhân trên Shopee (haichurong1712) chỉ cung cấp ấn phẩm văn phòng phẩm và biểu mẫu in sẵn mang tính tham khảo kèm hướng dẫn kỹ thuật điền ô, không bán tệp số và không thực hiện dịch vụ hành nghề luật sư. Với vụ việc có tranh chấp phức tạp cần thẩm định hồ sơ riêng, vui lòng trao đổi đặt lịch qua mục Liên hệ.'}
                  </p>
                </div>
              </div>

              <a
                href="/lien-he"
                onClick={(e) => handleSpaLink(e, '/lien-he')}
                className="min-h-[44px] px-6 py-2.5 rounded-full border border-[#0F2144]/30 dark:border-white/25 hover:border-[#0F2144] dark:hover:border-white/50 text-[#0F2144] dark:text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
              >
                <span>{locale === 'en' ? 'Need Case Review?' : 'Cần trao đổi hồ sơ riêng?'}</span>
                <ArrowRightIcon className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
