import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import FaqSection from './FaqSection';
import { useLanguage } from '../context/LanguageContext';
import { FEE_CATEGORIES, FEE_SCHEDULE_ITEMS } from '../i18n/feeSchedule';
import { filterFeeItems, formatDisplayFee } from '../utils/feeFilter';
import { navigate } from '../utils/router';

const CATEGORY_BADGES = {
  advisory: { vi: 'Tư vấn & Soạn thảo', en: 'Advisory & Drafting' },
  representation: { vi: 'Đại diện Ngoài tố tụng', en: 'Pre-Litigation' },
  litigation: { vi: 'Tranh tụng tại Tòa án', en: 'Court Litigation' },
};

export default function FeeSchedulePage() {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const shelfRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredItems = useMemo(
    () =>
      filterFeeItems(FEE_SCHEDULE_ITEMS, {
        category: activeCategory,
        query: searchQuery,
        locale,
      }),
    [activeCategory, searchQuery, locale]
  );

  const updateScrollControls = useCallback(() => {
    const el = shelfRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = shelfRef.current;
    if (el) el.scrollLeft = 0;
    updateScrollControls();
    window.addEventListener('resize', updateScrollControls);
    return () => window.removeEventListener('resize', updateScrollControls);
  }, [filteredItems, updateScrollControls]);

  const scrollShelf = (direction) => {
    const el = shelfRef.current;
    if (!el) return;
    const step = Math.min(380, Math.round(el.clientWidth * 0.85));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handleRequestQuote = (item) => {
    try {
        sessionStorage.setItem(
          'hp_prefill_service',
          JSON.stringify({
            label: `#${item.stt} ${item.service[locale]}`,
            fee: formatDisplayFee(item.fee[locale], locale, item.unit?.[locale]),
          })
        );
      sessionStorage.setItem('hp_prefill_source', `bang_gia:#${String(item.stt).padStart(2, '0')}`);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    navigate('/lien-he');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-slate-900 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-900 overflow-x-clip">
      <Navbar />

      <main id="main-content" className="flex-grow">
        {/* Editorial Header Band */}
        <section className="bg-[#FAF9F6] border-b border-slate-200/80 py-12 sm:py-16 text-left">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-600 mb-3 ykvn-accent-block">
                {locale === 'vi' ? 'KHUNG CHI PHÍ THAM KHẢO' : 'REFERENCE FEE GUIDE'}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#0F2144] font-serif tracking-tight leading-[1.2]">
                {locale === 'vi' ? 'Khung chi phí pháp lý Dân sự tham khảo' : 'Reference Civil Legal Fee Guide'}
              </h1>
            </div>
          </div>
        </section>

        {/* Pill Filter & Search Bar */}
        <section className="bg-white border-b border-slate-200/80 py-5 text-left">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {FEE_CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold border transition-all active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'bg-[#0F2144] text-white border-[#0F2144] shadow-sm'
                        : 'bg-[#F5F5F7] text-slate-700 border-transparent hover:bg-slate-200/80 hover:text-[#0F2144]'
                    }`}
                  >
                    {cat.label[locale]}
                  </button>
                );
              })}
            </div>

            <div className="w-full lg:w-72 relative">
              <label htmlFor="fee-search" className="sr-only">
                {locale === 'vi' ? 'Tìm kiếm dịch vụ' : 'Search services'}
              </label>
              <input
                id="fee-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  locale === 'vi' ? 'Tìm dịch vụ, mức phí...' : 'Search service or fee...'
                }
                className="w-full min-h-[44px] px-4 pr-16 rounded-full text-xs sm:text-sm bg-[#F5F5F7] border border-transparent text-slate-900 placeholder:text-slate-600 focus:outline-none focus:bg-white focus:border-slate-300 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-semibold text-slate-600 hover:text-[#0F2144] cursor-pointer"
                >
                  {locale === 'vi' ? 'Xóa' : 'Clear'}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Apple-inspired Spaced Service Blocks Grid */}
        <section className="py-10 sm:py-14 bg-[#F5F5F7] text-left">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6 text-xs text-slate-600">
              <span>
                {locale === 'vi'
                  ? `Hiển thị ${filteredItems.length} / ${FEE_SCHEDULE_ITEMS.length} hạng mục dịch vụ`
                  : `Showing ${filteredItems.length} of ${FEE_SCHEDULE_ITEMS.length} service items`}
              </span>
              <span className="font-medium tabular-nums">
                {locale === 'vi' ? 'Đơn vị: VNĐ (chưa gồm VAT)' : 'Currency: VND (excl. VAT)'}
              </span>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-[22px] bg-white border border-slate-200/80 py-14 px-6 text-center space-y-4 shadow-[0_2px_16px_rgba(15,33,68,0.04)]">
                <p className="text-sm text-slate-600">
                  {locale === 'vi'
                    ? 'Không tìm thấy dịch vụ phù hợp với từ khóa bạn vừa nhập.'
                    : 'No services match your current search filter.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F2144] text-white text-xs font-semibold hover:bg-[#162A56] active:scale-[0.98] transition-all cursor-pointer"
                >
                  {locale === 'vi'
                    ? `Hiển thị toàn bộ ${FEE_SCHEDULE_ITEMS.length} dịch vụ`
                    : `Show All ${FEE_SCHEDULE_ITEMS.length} Services`}
                </button>
              </div>
            ) : (
              <div>
                <div
                  ref={shelfRef}
                  onScroll={updateScrollControls}
                  className="flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 pt-1 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
                >
                  {filteredItems.map((item) => {
                    const categoryLabel = CATEGORY_BADGES[item.category]?.[locale] || '';
                    return (
                      <article
                        key={item.stt}
                        className="group w-[82vw] max-w-[340px] sm:w-[340px] lg:w-[360px] shrink-0 snap-start min-h-[370px] sm:min-h-[395px] rounded-[24px] bg-white dark:bg-[#101B30] p-7 sm:p-8 border border-slate-200/60 dark:border-white/10 shadow-[0_4px_24px_rgba(15,33,68,0.06)] hover:shadow-[0_14px_36px_rgba(15,33,68,0.11)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
                      >
                        <div>
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                            {categoryLabel}
                          </span>

                          <h2 className="mt-1.5 text-xl sm:text-[1.3rem] font-bold text-[#0F2144] dark:text-white leading-snug tracking-tight">
                            {item.service[locale]}
                          </h2>

                          {item.note[locale] && (
                            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                              {item.note[locale]}
                            </p>
                          )}
                        </div>

                        {item.image && (
                          <div className="my-5 h-36 sm:h-40 w-full flex items-center justify-center rounded-2xl dark:bg-white/95 dark:p-2">
                            <img
                              src={item.image}
                              alt=""
                              width={480}
                              height={320}
                              loading="lazy"
                              decoding="async"
                              className="max-h-full max-w-full object-contain mix-blend-multiply dark:mix-blend-normal transition-transform duration-300 group-hover:scale-[1.04]"
                            />
                          </div>
                        )}

                        <div className="mt-2 flex items-center justify-between gap-3">
                          <span className="text-sm sm:text-[15px] font-semibold text-[#0F2144] dark:text-slate-100 tabular-nums leading-snug">
                            {formatDisplayFee(item.fee[locale], locale, item.unit?.[locale])}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRequestQuote(item)}
                            className="min-h-[40px] px-5 py-2 rounded-full bg-[#0F2144] hover:bg-[#183161] text-white text-xs sm:text-sm font-semibold active:scale-[0.98] transition-all shrink-0 cursor-pointer"
                          >
                            {locale === 'vi' ? 'Đăng ký' : 'Inquire'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {filteredItems.length > 1 && (
                  <div className="mt-3 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => scrollShelf(-1)}
                      disabled={!canScrollLeft}
                      aria-label={locale === 'vi' ? 'Cuộn sang trái' : 'Scroll left'}
                      className="w-11 h-11 rounded-full bg-slate-200/80 dark:bg-white/10 text-[#0F2144] dark:text-white hover:bg-slate-300/80 dark:hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M15 18l-6-6 6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollShelf(1)}
                      disabled={!canScrollRight}
                      aria-label={locale === 'vi' ? 'Cuộn sang phải' : 'Scroll right'}
                      className="w-11 h-11 rounded-full bg-slate-200/80 dark:bg-white/10 text-[#0F2144] dark:text-white hover:bg-slate-300/80 dark:hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed active:scale-95 transition-all inline-flex items-center justify-center cursor-pointer"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <FaqSection compact />
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
