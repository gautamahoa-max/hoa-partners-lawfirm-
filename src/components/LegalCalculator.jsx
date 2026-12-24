import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FEE_HOMEPAGE_GROUPS } from '../i18n/feeHomepageGroups';
import { handleSpaLink, navigate } from '../utils/router';

const CARD_WATERMARKS = {
  advisory: (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full h-full"
    >
      <circle cx="48" cy="24" r="9" />
      <path d="M48 11v3M48 34v3M35 24h3M58 24h3M39 15l2 2M55 31l2 2M57 15l-2 2M41 31l-2 2" />
      <rect x="14" y="28" width="26" height="34" rx="2" />
      <path d="M20 38h14M20 45h14M20 52h9" />
    </svg>
  ),
  representation: (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full h-full"
    >
      <rect x="18" y="22" width="26" height="40" rx="1.5" />
      <rect x="44" y="34" width="18" height="28" rx="1.5" />
      <path d="M25 31h4M33 31h4M25 39h4M33 39h4M25 47h4M33 47h4M50 42h6M50 49h6M12 62h56" />
    </svg>
  ),
  litigation: (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full h-full"
    >
      <path d="M40 12 62 21v17c0 14-9.5 23.5-22 29-12.5-5.5-22-15-22-29V21l22-9Z" />
      <path d="M40 26v24M29 33h22M32 50h16" />
    </svg>
  ),
};

/**
 * 3-card Fee Overview section on the Homepage synchronized directly with FEE_HOMEPAGE_GROUPS.
 */
export default function LegalCalculator() {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';
  const cards = FEE_HOMEPAGE_GROUPS[locale];

  const handleSelectPackage = (card) => {
    try {
      sessionStorage.setItem(
        'hp_prefill_service',
        JSON.stringify({
          label: card.title,
          fee: `${card.fromLabel} ${card.priceText} ${card.currency}`,
        })
      );
      sessionStorage.setItem('hp_prefill_source', `trang_chu:${card.id}`);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    navigate('/lien-he');
  };

  return (
    <section
      id="bao-gia"
      className="relative py-16 sm:py-24 bg-gradient-to-br from-[#ECF1F8] via-[#F6F8FC] to-[#E6EEF7] dark:from-[#0B1324] dark:via-[#0F1B33] dark:to-[#0C1629] border-b border-slate-200/80 dark:border-white/10 scroll-mt-20 overflow-hidden cv-auto"
    >
      {/* Ambient luminous orbs for Liquid Glass refraction */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-16 w-96 h-96 rounded-full bg-sky-300/30 dark:bg-sky-500/15 blur-3xl" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[34rem] h-80 rounded-full bg-indigo-200/30 dark:bg-indigo-500/15 blur-3xl" />
        <div className="absolute -bottom-24 -right-12 w-96 h-96 rounded-full bg-blue-200/35 dark:bg-blue-500/15 blur-3xl" />
        <div className="absolute bottom-10 left-1/4 w-72 h-72 rounded-full bg-amber-100/40 dark:bg-amber-400/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center mb-12 sm:mb-14">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2144] dark:text-white tracking-tight font-serif">
            {locale === 'vi' ? 'Khung chi phí pháp lý tham khảo' : 'Reference Civil Legal Fee Guide'}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {locale === 'vi'
              ? 'Bảng tổng hợp khung chi phí thị trường tham chiếu (20 hạng mục Dân sự) giúp chuẩn bị ngân sách trước khi làm việc cùng Luật sư hướng dẫn hoặc tổ chức hành nghề luật sư có thẩm quyền ký Hợp đồng dịch vụ pháp lý.'
              : 'Reference market fee benchmarks (20 civil-law categories) for advance budget planning before executing a formal Legal Service Contract with licensed supervising counsel.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-9 max-w-6xl mx-auto items-stretch">
          {cards.map((card) => (
            <article
              key={card.id}
              className={`group bg-white/55 hover:bg-white/68 dark:bg-[#132038]/75 dark:hover:bg-[#182947]/85 backdrop-blur-2xl backdrop-saturate-150 rounded-[28px] border ${
                card.badge
                  ? 'border-[#9A4A08]/45 dark:border-[#F0C16B]/55 ring-1 ring-[#9A4A08]/15 dark:ring-[#F0C16B]/20'
                  : 'border-white/80 dark:border-white/[0.12]'
              } shadow-[0_18px_48px_rgba(15,33,68,0.08),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(15,33,68,0.04)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.12)] hover:shadow-[0_26px_60px_rgba(15,33,68,0.12),inset_0_1px_1px_rgba(255,255,255,1)] dark:hover:shadow-[0_26px_60px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.18)] hover:-translate-y-1 pt-9 pb-8 px-7 sm:px-8 flex flex-col justify-between relative overflow-hidden transition-all duration-300`}
            >
              {/* Specular liquid-glass sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/55 via-white/10 to-sky-100/20 dark:from-white/[0.08] dark:via-white/[0.02] dark:to-sky-400/[0.05]"
              />

              {card.badge && (
                <span className="hot-badge-modern absolute top-5 right-6 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-[0.14em] text-white dark:text-[#0F2144] ring-1 ring-white/40 dark:ring-white/30 select-none">
                  <span className="hot-badge-sheen" aria-hidden="true" />
                  <svg className="relative z-10 w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12.7 2.3a.75.75 0 0 0-1.2.37c-.64 2.2-2.06 3.53-3.42 4.82C6.46 9.03 5 10.42 5 13.5a7 7 0 1 0 14 0c0-3.28-1.92-6.1-3.98-8.28a19.7 19.7 0 0 0-2.32-2.92ZM12 19a3.5 3.5 0 0 1-3.5-3.5c0-1.45.77-2.43 1.78-3.47.4-.42.84-.86 1.25-1.36.73.84 1.56 1.85 1.88 2.95.33-.38.58-.86.72-1.4A4.2 4.2 0 0 1 15.5 15.5 3.5 3.5 0 0 1 12 19Z" />
                  </svg>
                  <span className="relative z-10">{card.badge}</span>
                </span>
              )}

              <div
                aria-hidden="true"
                className={`absolute ${card.badge ? 'top-14' : 'top-4'} right-4 w-20 h-20 text-[#0F2144]/[0.07] dark:text-white/[0.06] pointer-events-none`}
              >
                {CARD_WATERMARKS[card.id]}
              </div>

              <div className="relative z-10">
                <div className={`mt-2 mb-5 ${card.badge ? 'pr-20' : 'pr-8'}`}>
                  <h3 className="text-lg sm:text-[20px] font-bold text-[#0F2144] dark:text-white text-left">
                    {card.title}
                  </h3>
                </div>

                <div className="-ml-7 sm:-ml-8 pl-7 sm:pl-8 pr-5 py-3 rounded-r-full bg-white/65 dark:bg-white/[0.07] backdrop-blur-md border-y border-r border-white/90 dark:border-white/[0.14] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_4px_14px_rgba(15,33,68,0.05)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_4px_14px_rgba(0,0,0,0.25)] w-[94%] mb-7 text-left flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 shrink-0">
                    {card.fromLabel}
                  </span>
                  <span className="text-xl lg:text-2xl font-extrabold text-[#0F2144] dark:text-[#7EB0E6] tracking-tight tabular-nums whitespace-nowrap">
                    {card.priceText}
                  </span>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0">{card.currency}</span>
                </div>

                <p className="text-sm font-bold text-[#0F2144]/85 dark:text-slate-200 mb-4 text-left">
                  {card.popularLabel}
                </p>

                <ul className="space-y-3 text-left mb-8">
                  {card.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span aria-hidden="true" className="text-[#0F2144]/45 dark:text-[#7EB0E6]/80 font-bold text-xs mt-1 shrink-0">
                        ▸
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPackage(card)}
                className="relative z-10 w-[82%] mx-auto py-3 px-6 rounded-full bg-[#0F2144]/90 hover:bg-[#0F2144] dark:bg-[#2F649B] dark:hover:bg-[#3A75B3] backdrop-blur-md border border-white/25 text-white font-semibold text-sm shadow-[0_8px_24px_rgba(15,33,68,0.22),inset_0_1px_1px_rgba(255,255,255,0.28)] hover:shadow-[0_12px_28px_rgba(15,33,68,0.3),inset_0_1px_1px_rgba(255,255,255,0.38)] active:scale-[0.98] transition-all cursor-pointer text-center"
              >
                {card.cta}
              </button>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href="/bang-gia"
            onClick={(e) => handleSpaLink(e, '/bang-gia')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-full bg-white/80 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.14] border border-[#0F2144]/20 dark:border-white/20 hover:border-[#0F2144] dark:hover:border-white/35 text-sm font-semibold text-[#0F2144] dark:text-white shadow-sm transition-all"
          >
            <span>
              {locale === 'vi'
                ? 'Xem toàn bộ Biểu phí chi tiết'
                : 'View Full Fee Schedule'}
            </span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
