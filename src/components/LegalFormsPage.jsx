import React, { useEffect, useMemo, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CloseIcon,
  FileTextIcon,
  ShieldCheckIcon,
} from './Icons';
import { useLanguage } from '../context/LanguageContext';
import {
  buildShopeeUrl,
  filterFormNiches,
  FORM_NICHE_SLUGS,
  getAllFormItems,
  LEGAL_FORM_NICHES,
  QUICK_SEARCH_TAGS,
  SHOPEE_SHOP_URL,
} from '../i18n/legalForms';
import { handleSpaLink } from '../utils/router';

export default function LegalFormsPage({ initialNiche = null }) {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';
  const [selectedNiche, setSelectedNiche] = useState(
    initialNiche && FORM_NICHE_SLUGS.has(initialNiche) ? initialNiche : null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTarget, setPreviewTarget] = useState(null);

  useEffect(() => {
    setSelectedNiche(initialNiche && FORM_NICHE_SLUGS.has(initialNiche) ? initialNiche : null);
  }, [initialNiche]);

  useEffect(() => {
    if (!previewTarget) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPreviewTarget(null);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewTarget]);

  const totalItemsCount = useMemo(() => getAllFormItems(locale).length, [locale]);

  const filteredNiches = useMemo(
    () =>
      filterFormNiches({
        nicheId: selectedNiche,
        query: searchQuery,
        locale,
      }),
    [selectedNiche, searchQuery, locale]
  );

  const visibleItemsCount = useMemo(
    () => filteredNiches.reduce((sum, niche) => sum + niche[locale].tiers.length, 0),
    [filteredNiches, locale]
  );

  const selectNiche = (nicheId) => {
    setSelectedNiche(nicheId);
    const nextPath = nicheId ? `/bieu-mau/${nicheId}` : '/bieu-mau';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    selectNiche(null);
  };

  const mainShopeeUrl = buildShopeeUrl({
    campaign: selectedNiche || 'bieu_mau_hub',
    content: 'hero_cta',
  });

  const activePreviewContent = previewTarget
    ? {
        niche: previewTarget.niche,
        nicheLocale: previewTarget.niche[locale],
        tier: previewTarget.tier,
      }
    : null;

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0B1220] text-[#0F2144] dark:text-slate-100 flex flex-col">
      <Navbar />

      <main id="main-content" className="flex-1 pt-24 pb-20">
        {/* Editorial Header */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
          <div className="rounded-[28px] bg-[#FAF9F6] dark:bg-[#132038] border border-slate-200/90 dark:border-white/15 p-6 sm:p-10 shadow-[0_8px_32px_rgba(15,33,68,0.06)]">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#9A4A08] dark:text-[#F0C16B]">
                <FileTextIcon className="w-4 h-4" />
                {locale === 'en'
                  ? 'PRINTED LEGAL STATIONERY & CHECKLISTS'
                  : 'CÔNG CỤ CHUẨN BỊ HỒ SƠ & ẤN PHẨM IN SẴN'}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#0F2144]/8 dark:bg-white/10 text-[#0F2144] dark:text-slate-200 border border-[#0F2144]/15 dark:border-white/15">
                {locale === 'en'
                  ? `${totalItemsCount} SKUs available on Shopee`
                  : `${totalItemsCount} mã ấn phẩm đang mở bán trên Shopee`}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2144] dark:text-white font-serif tracking-tight max-w-4xl">
              {locale === 'en'
                ? 'Printed Legal Form Packs & Document Checklists'
                : 'Kho Biểu mẫu Pháp luật In sẵn & Checklist Điền Hồ sơ'}
            </h1>

            <p className="mt-4 text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
              {locale === 'en'
                ? 'Look up required documents for free, preview watermarked A4 and carbonless form layouts, and order flat-packed physical stationery packs delivered nationwide via Shopee.'
                : 'Tra cứu miễn phí danh mục giấy tờ cần mang trước khi nộp Tòa án hoặc đi công chứng, xem trước bố cục bản in A4 / sổ carbon có watermark và đặt mua ấn phẩm giấy vật lý giao hàng toàn quốc qua Shopee.'}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <a
                href={mainShopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-6 py-3 rounded-full bg-[#0F2144] hover:bg-[#162A56] dark:bg-[#2F649B] dark:hover:bg-[#3A75B3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {locale === 'en' ? 'Open Shopee Storefront' : 'Mở Gian hàng Shopee'}
                </span>
                <span aria-hidden="true">↗</span>
              </a>

              <a
                href="/lien-he"
                onClick={(e) => handleSpaLink(e, '/lien-he')}
                className="min-h-[44px] px-6 py-3 rounded-full bg-white hover:bg-slate-50 dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-slate-300 dark:border-white/20 text-[#0F2144] dark:text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {locale === 'en'
                    ? 'Need case-specific legal drafting?'
                    : 'Cần luật sư soạn thảo theo vụ việc riêng?'}
                </span>
                <ArrowRightIcon className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Search + Quick Tags + Niche Filter Toolbar */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="rounded-[24px] bg-white dark:bg-[#132038] border border-slate-200/90 dark:border-white/15 p-5 sm:p-6 shadow-[0_4px_20px_rgba(15,33,68,0.04)] space-y-4">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-400"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-4.35-4.35m1.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </span>
                <label htmlFor="legal-form-search" className="sr-only">
                  {locale === 'en'
                    ? 'Search form code or document name'
                    : 'Tìm mã biểu mẫu hoặc tên văn bản'}
                </label>
                <input
                  id="legal-form-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    locale === 'en'
                      ? 'Search form code (BM-06) or keyword: divorce, deposit, debt claim, lease...'
                      : 'Tìm theo mã (BM-06) hoặc từ khóa: ly hôn, đặt cọc, đòi nợ, thuê nhà...'
                  }
                  className="w-full min-h-[44px] pl-11 pr-20 py-2.5 rounded-full bg-[#FAF9F6] dark:bg-[#0B1220] border border-slate-300 dark:border-white/20 text-sm text-[#0F2144] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#9A4A08] dark:focus:ring-[#F0C16B]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] px-3 rounded-full text-xs font-semibold text-slate-600 hover:text-[#0F2144] dark:text-slate-300 dark:hover:text-white bg-slate-200/70 dark:bg-white/10 transition-colors"
                  >
                    {locale === 'en' ? 'Clear' : 'Xóa'}
                  </button>
                )}
              </div>

              <div className="text-xs sm:text-sm font-semibold tabular-nums text-slate-600 dark:text-slate-300 shrink-0 px-1">
                {locale === 'en'
                  ? `Showing ${visibleItemsCount} / ${totalItemsCount} items`
                  : `Hiển thị ${visibleItemsCount} / ${totalItemsCount} mã ấn phẩm`}
              </div>
            </div>

            {/* Quick Search Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mr-1">
                {locale === 'en' ? 'Popular:' : 'Hay tìm:'}
              </span>
              {QUICK_SEARCH_TAGS[locale].map((tag) => {
                const isSelectedTag = searchQuery.trim().toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSearchQuery(isSelectedTag ? '' : tag)}
                    className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                      isSelectedTag
                        ? 'bg-[#9A4A08] text-white border-[#9A4A08] dark:bg-[#F0C16B] dark:text-[#0F2144] dark:border-[#F0C16B]'
                        : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-[#9A4A08]/60 hover:text-[#9A4A08] dark:bg-white/[0.06] dark:text-slate-200 dark:border-white/15 dark:hover:border-[#F0C16B]/60'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200/80 dark:border-white/10">
              <button
                type="button"
                onClick={() => selectNiche(null)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                  selectedNiche === null
                    ? 'bg-[#0F2144] text-white dark:bg-[#F0C16B] dark:text-[#0F2144]'
                    : 'bg-[#FAF9F6] dark:bg-[#0B1220] text-[#0F2144] dark:text-slate-200 border border-slate-200 dark:border-white/15 hover:border-[#0F2144]/40'
                }`}
              >
                {locale === 'en'
                  ? `All Categories (${totalItemsCount})`
                  : `Tất cả 3 nhóm (${totalItemsCount})`}
              </button>

              {LEGAL_FORM_NICHES.map((niche) => {
                const isActive = selectedNiche === niche.id;
                const nicheData = niche[locale];
                return (
                  <button
                    key={niche.id}
                    type="button"
                    onClick={() => selectNiche(niche.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#0F2144] text-white dark:bg-[#F0C16B] dark:text-[#0F2144]'
                        : 'bg-[#FAF9F6] dark:bg-[#0B1220] text-[#0F2144] dark:text-slate-200 border border-slate-200 dark:border-white/15 hover:border-[#0F2144]/40'
                    }`}
                  >
                    {nicheData.shortTitle} ({nicheData.tiers.length})
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Empty State or Niche Sections */}
        {filteredNiches.length === 0 ? (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
            <div className="rounded-[24px] bg-white dark:bg-[#132038] border border-slate-200/90 dark:border-white/15 p-8 sm:p-12 text-center shadow-[0_6px_28px_rgba(15,33,68,0.05)]">
              <h2 className="text-2xl font-bold text-[#0F2144] dark:text-white font-serif">
                {locale === 'en'
                  ? 'No matching printed form packs found'
                  : 'Chưa tìm thấy mã biểu mẫu phù hợp'}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
                {locale === 'en'
                  ? 'Try clearing your search keyword or switching back to all 3 legal stationery categories.'
                  : 'Thử xóa từ khóa tìm kiếm hiện tại hoặc chuyển lại về toàn bộ 3 nhóm ấn phẩm để xem đủ 12 mã.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F2144] hover:bg-[#162A56] dark:bg-[#F0C16B] dark:text-[#0F2144] text-white text-sm font-semibold transition-colors"
              >
                {locale === 'en' ? 'Reset filters' : 'Xóa bộ lọc & xem tất cả'}
              </button>
            </div>
          </section>
        ) : (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {filteredNiches.map((niche) => {
              const content = niche[locale];

              return (
                <section
                  key={niche.id}
                  id={niche.id}
                  aria-labelledby={`${niche.id}-heading`}
                  className="rounded-[28px] bg-[#FAF9F6] dark:bg-[#132038] border border-slate-200/90 dark:border-white/15 p-6 sm:p-9 shadow-[0_6px_28px_rgba(15,33,68,0.05)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A4A08] dark:text-[#F0C16B]">
                      {content.badge}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-[#0F2144] dark:text-slate-200 bg-white dark:bg-[#0B1220] px-3.5 py-1 rounded-full border border-slate-200 dark:border-white/15">
                      {content.priceRange}
                    </span>
                  </div>

                  <h2
                    id={`${niche.id}-heading`}
                    className="mt-2 text-2xl sm:text-3xl font-bold text-[#0F2144] dark:text-white font-serif tracking-tight"
                  >
                    {content.title}
                  </h2>

                  <p className="mt-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                    {content.summary}
                  </p>

                  {/* Free Checklist */}
                  <div className="mt-6 rounded-[20px] bg-white dark:bg-[#0F172A]/75 border border-slate-200/80 dark:border-white/10 p-5 sm:p-6">
                    <h3 className="text-base sm:text-lg font-bold text-[#0F2144] dark:text-white mb-4 flex items-center gap-2">
                      <CheckCircleIcon className="w-5 h-5 text-[#9A4A08] dark:text-[#F0C16B] shrink-0" />
                      <span>{content.checklistTitle}</span>
                    </h3>
                    <ol className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {content.checklist.map((step, idx) => (
                        <li
                          key={step}
                          className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                        >
                          <span className="w-6 h-6 rounded-full bg-[#9A4A08]/12 dark:bg-[#F0C16B]/20 text-[#9A4A08] dark:text-[#F0C16B] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* 2-Column Catalog Cards */}
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                    {content.tiers.map((tier) => {
                      const tierShopeeUrl = buildShopeeUrl({
                        campaign: niche.id,
                        content: tier.id,
                      });

                      return (
                        <article
                          key={tier.id}
                          className={`rounded-[22px] p-5 sm:p-6 flex flex-col justify-between transition-shadow ${
                            tier.highlight
                              ? 'bg-white dark:bg-[#0F1E36] border-2 border-[#9A4A08]/45 dark:border-[#F0C16B]/55 shadow-[0_8px_28px_rgba(154,74,8,0.08)]'
                              : 'bg-white dark:bg-[#0F172A]/85 border border-slate-200/90 dark:border-white/12'
                          }`}
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold tracking-wide bg-[#0F2144]/8 dark:bg-white/12 text-[#0F2144] dark:text-slate-100 tabular-nums">
                                {tier.code}
                              </span>
                              <span
                                className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-[0.1em] ${
                                  tier.highlight
                                    ? 'bg-[#9A4A08]/12 text-[#9A4A08] dark:bg-[#F0C16B]/20 dark:text-[#F0C16B]'
                                    : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                                }`}
                              >
                                {tier.badge}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-[#0F2144] dark:text-white font-serif leading-snug">
                              {tier.name}
                            </h3>

                            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                              <div>
                                <span className="text-2xl sm:text-3xl font-bold text-[#0F2144] dark:text-white tabular-nums">
                                  {tier.price}
                                </span>
                                <span className="ml-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                  {tier.currency}
                                </span>
                              </div>
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-[#FAF9F6] dark:bg-white/10 px-2.5 py-1 rounded-full border border-slate-200/80 dark:border-white/10">
                                {tier.packCount}
                              </span>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/10">
                              <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 mb-2">
                                {locale === 'en' ? 'Included in this pack:' : 'Bộ này gồm:'}
                              </p>
                              <ul className="space-y-2">
                                {tier.includedItems.map((entry) => (
                                  <li
                                    key={entry.label}
                                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#9A4A08] dark:bg-[#F0C16B] shrink-0"
                                    />
                                    <span>
                                      {entry.gift && (
                                        <span className="inline-block mr-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-[#9A4A08]/12 text-[#9A4A08] dark:bg-[#F0C16B]/20 dark:text-[#F0C16B]">
                                          {locale === 'en' ? 'Gift' : 'Tặng kèm'}
                                        </span>
                                      )}
                                      {entry.label}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row gap-2.5">
                            <button
                              type="button"
                              onClick={() => setPreviewTarget({ niche, tier })}
                              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-full bg-[#FAF9F6] hover:bg-slate-100 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] border border-slate-300 dark:border-white/20 text-[#0F2144] dark:text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <span>{locale === 'en' ? 'Preview Layout' : 'Xem trước mẫu'}</span>
                            </button>

                            <a
                              href={tierShopeeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`min-h-[44px] flex-1 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                                tier.highlight
                                  ? 'bg-[#9A4A08] hover:bg-[#7D3C06] text-white dark:bg-[#F0C16B] dark:hover:bg-[#E0AF55] dark:text-[#0F2144]'
                                  : 'bg-[#0F2144] hover:bg-[#162A56] text-white dark:bg-[#2F649B] dark:hover:bg-[#3A75B3]'
                              }`}
                            >
                              <span>{locale === 'en' ? 'Order on Shopee' : 'Đặt trên Shopee'}</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* 3-Pillar Quality Band */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="rounded-[26px] bg-white dark:bg-[#132038] border border-slate-200/90 dark:border-white/15 p-6 sm:p-8 shadow-[0_6px_28px_rgba(15,33,68,0.04)]">
            <h2 className="text-2xl font-bold text-[#0F2144] dark:text-white font-serif tracking-tight">
              {locale === 'en'
                ? 'Why Choose Printed Stationery From This Catalog'
                : 'Vì sao chọn ấn phẩm biểu mẫu tại đây'}
            </h2>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl bg-[#FAF9F6] dark:bg-[#0B1220] border border-slate-200/80 dark:border-white/10 p-5">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A4A08] dark:text-[#F0C16B]">
                  01
                </span>
                <h3 className="mt-1.5 text-base font-bold text-[#0F2144] dark:text-white">
                  {locale === 'en'
                    ? '80gsm A4 & Self-Copying Carbon Books'
                    : 'Giấy A4 80gsm & Sổ Carbon 2–3 liên'}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === 'en'
                    ? 'Crisp laser typography, wide margins for filing, flat packaging, and backing boards for carbonless books.'
                    : 'Mực in sắc nét, chừa lề trái đóng gáy Tòa án, đóng hộp phẳng chống quăn và có bìa kê viết trực tiếp.'}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF9F6] dark:bg-[#0B1220] border border-slate-200/80 dark:border-white/10 p-5">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A4A08] dark:text-[#F0C16B]">
                  02
                </span>
                <h3 className="mt-1.5 text-base font-bold text-[#0F2144] dark:text-white">
                  {locale === 'en'
                    ? 'Structured Around Practical Filings'
                    : 'Cập nhật theo khung pháp lý hiện hành'}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === 'en'
                    ? 'Layouts reflect real-world filing habits and 2024–2026 updates (Res. 03/2026, Decree 96/2024) for clear field completion.'
                    : 'Bố cục rà soát từ thực tế hồ sơ và văn bản mới (NQ 03/2026 về đặt cọc, NĐ 96/2024 về nhà ở) để điền đúng trọng tâm.'}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF9F6] dark:bg-[#0B1220] border border-slate-200/80 dark:border-white/10 p-5">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A4A08] dark:text-[#F0C16B]">
                  03
                </span>
                <h3 className="mt-1.5 text-base font-bold text-[#0F2144] dark:text-white">
                  {locale === 'en'
                    ? 'Included Guide Sheets & Checklists'
                    : 'Tặng kèm hướng dẫn điền & checklist gốc'}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {locale === 'en'
                    ? 'Every pack bundles sample filling tips and required ID/supporting paper checklists to reduce rework.'
                    : 'Mỗi mã đều in kèm gợi ý điền mục dễ sai và danh mục giấy tờ gốc cần photo chứng thực trước khi đi nộp.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Compliance & Scope Notice Band */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="rounded-[24px] bg-white dark:bg-[#132038] border border-slate-200/90 dark:border-white/15 p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#0F2144]/8 dark:bg-white/10 text-[#0F2144] dark:text-[#F0C16B] flex items-center justify-center shrink-0">
              <ShieldCheckIcon className="w-5 h-5" />
            </div>
            <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <p className="font-bold text-[#0F2144] dark:text-white mb-1">
                {locale === 'en'
                  ? 'Transparency & Scope Notice'
                  : 'Lưu ý minh bạch về tính chất tham khảo & giao dịch qua Shopee'}
              </p>
              <p>
                {locale === 'en'
                  ? 'Printed legal forms sold on our personal Shopee storefront (haichurong1712) are physical paper stationery packs for self-preparation reference and do not substitute for case-specific advice from a practicing lawyer. This website does not collect payments or process e-commerce orders directly — all transactions are handled securely on Shopee.'
                  : 'Các bộ biểu mẫu in sẵn tại gian hàng Shopee cá nhân (haichurong1712) là ấn phẩm giấy A4 và sổ carbon vật lý hỗ trợ người dùng tham khảo, tự chuẩn bị hồ sơ, không thay thế dịch vụ tư vấn pháp lý chuyên sâu theo từng tranh chấp cụ thể. Website không trực tiếp thu tiền hay xử lý đơn hàng; mọi giao dịch mua ấn phẩm thực hiện minh bạch qua nền tảng Shopee.'}{' '}
                <a
                  href={SHOPEE_SHOP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#9A4A08] dark:text-[#F0C16B] underline underline-offset-4"
                >
                  {locale === 'en' ? 'Visit Shopee shop ↗' : 'Xem gian hàng Shopee ↗'}
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Watermarked Preview & Detail Modal */}
      {activePreviewContent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F2144]/70 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setPreviewTarget(null);
            }
          }}
        >
          <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#FAF9F6] dark:bg-[#132038] border border-slate-200 dark:border-white/20 shadow-2xl p-5 sm:p-8 text-[#0F2144] dark:text-slate-100">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/15">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#0F2144] text-white dark:bg-[#F0C16B] dark:text-[#0F2144] tabular-nums">
                    {activePreviewContent.tier.code}
                  </span>
                  <span className="text-xs font-semibold text-[#9A4A08] dark:text-[#F0C16B]">
                    {activePreviewContent.nicheLocale.title}
                  </span>
                </div>
                <h2
                  id="preview-modal-title"
                  className="text-xl sm:text-2xl font-bold text-[#0F2144] dark:text-white font-serif"
                >
                  {activePreviewContent.tier.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setPreviewTarget(null)}
                aria-label={locale === 'en' ? 'Close preview modal' : 'Đóng cửa sổ xem trước'}
                className="min-h-[44px] min-w-[44px] rounded-full bg-white dark:bg-white/10 border border-slate-300 dark:border-white/20 flex items-center justify-center text-[#0F2144] dark:text-white hover:bg-slate-100 dark:hover:bg-white/20 transition-colors shrink-0"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Watermarked Paper Layout (Preserved Light Paper Surface) */}
              <div className="lg:col-span-6" data-preserve-light="true">
                <div className="relative overflow-hidden rounded-2xl bg-white text-slate-900 border border-slate-300 shadow-[0_8px_24px_rgba(15,33,68,0.12)] p-5 sm:p-7 select-none">
                  {/* Diagonal Watermark Overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <span className="-rotate-30 text-2xl sm:text-3xl font-bold uppercase tracking-[0.22em] text-slate-900/[0.07] text-center leading-tight">
                      {locale === 'en'
                        ? 'SAMPLE PRINT • WATERMARK'
                        : 'MẪU IN SẴN • HOABESTRONG'}
                    </span>
                  </div>

                  <div className="relative space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                      <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#9A4A08]">
                        {activePreviewContent.tier.preview.docType}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {activePreviewContent.tier.packCount}
                      </span>
                    </div>

                    <div className="text-center space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        {locale === 'en'
                          ? 'SOCIALIST REPUBLIC OF VIETNAM'
                          : 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM'}
                      </p>
                      <p className="text-xs font-medium text-slate-500">
                        {locale === 'en'
                          ? 'Independence - Freedom - Happiness'
                          : 'Độc lập - Tự do - Hạnh phúc'}
                      </p>
                      <h3 className="pt-2 text-base sm:text-lg font-bold text-[#0F2144] font-serif">
                        {activePreviewContent.tier.preview.heading}
                      </h3>
                      <p className="text-xs text-slate-600 italic">
                        {activePreviewContent.tier.preview.subheading}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2">
                      {activePreviewContent.tier.preview.sections.map((section) => (
                        <div
                          key={section.title}
                          className="rounded-xl bg-[#FAF9F6] border border-slate-200/80 p-3.5 space-y-1.5"
                        >
                          <p className="text-xs font-bold text-[#0F2144]">{section.title}</p>
                          {section.lines.map((line) => (
                            <p key={line} className="text-xs text-slate-700 leading-relaxed break-words">
                              {line}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>

                    <p className="pt-2 border-t border-slate-200 text-xs text-slate-500 italic">
                      {activePreviewContent.tier.preview.footerNote}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Details, Checklist & Shopee CTA */}
              <div className="lg:col-span-6 space-y-5">
                <div className="rounded-2xl bg-white dark:bg-[#0B1220] border border-slate-200/90 dark:border-white/12 p-5">
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
                    <div>
                      <span className="text-2xl sm:text-3xl font-bold text-[#0F2144] dark:text-white tabular-nums">
                        {activePreviewContent.tier.price}
                      </span>
                      <span className="ml-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                        {activePreviewContent.tier.currency}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#9A4A08] dark:text-[#F0C16B]">
                      {activePreviewContent.tier.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-[#0F2144] dark:text-white uppercase tracking-[0.08em]">
                    {locale === 'en' ? 'What Is Inside This Pack' : 'Bộ này gồm gì'}
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {activePreviewContent.tier.includedItems.map((entry) => (
                      <li
                        key={entry.label}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                      >
                        <CheckCircleIcon className="w-4 h-4 text-[#9A4A08] dark:text-[#F0C16B] shrink-0 mt-0.5" />
                        <span>
                          {entry.gift && (
                            <span className="inline-block mr-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-[#9A4A08]/12 text-[#9A4A08] dark:bg-[#F0C16B]/20 dark:text-[#F0C16B]">
                              {locale === 'en' ? 'Gift' : 'Tặng kèm'}
                            </span>
                          )}
                          {entry.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#0B1220] border border-slate-200/90 dark:border-white/12 p-5">
                  <h3 className="text-sm font-bold text-[#0F2144] dark:text-white uppercase tracking-[0.08em]">
                    {locale === 'en'
                      ? 'Documents to Prepare Alongside'
                      : 'Tài liệu cần chuẩn bị kèm theo'}
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {activePreviewContent.nicheLocale.checklist.slice(0, 3).map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={buildShopeeUrl({
                      campaign: activePreviewContent.niche.id,
                      content: `${activePreviewContent.tier.id}_modal`,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 px-6 py-3 rounded-full bg-[#9A4A08] hover:bg-[#7D3C06] dark:bg-[#F0C16B] dark:hover:bg-[#E0AF55] text-white dark:text-[#0F2144] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>
                      {locale === 'en'
                        ? `Order ${activePreviewContent.tier.code} on Shopee`
                        : `Đặt bản in ${activePreviewContent.tier.code} trên Shopee`}
                    </span>
                    <span aria-hidden="true">↗</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setPreviewTarget(null)}
                    className="min-h-[44px] px-5 py-3 rounded-full bg-white dark:bg-white/10 border border-slate-300 dark:border-white/20 text-[#0F2144] dark:text-white text-sm font-semibold transition-colors hover:bg-slate-100 dark:hover:bg-white/20"
                  >
                    {locale === 'en' ? 'Close' : 'Đóng'}
                  </button>
                </div>

                {/* Sibling Related Forms */}
                <div className="pt-2">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 mb-2">
                    {locale === 'en' ? 'Related Packs in This Group:' : 'Mẫu liên quan trong nhóm:'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activePreviewContent.nicheLocale.tiers
                      .filter((sibling) => sibling.id !== activePreviewContent.tier.id)
                      .map((sibling) => (
                        <button
                          key={sibling.id}
                          type="button"
                          onClick={() =>
                            setPreviewTarget({
                              niche: activePreviewContent.niche,
                              tier: sibling,
                            })
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 text-xs font-semibold text-[#0F2144] dark:text-slate-200 hover:border-[#9A4A08] dark:hover:border-[#F0C16B] transition-colors"
                        >
                          {sibling.code} • {sibling.price} {sibling.currency}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <FloatingContact />
    </div>
  );
}
