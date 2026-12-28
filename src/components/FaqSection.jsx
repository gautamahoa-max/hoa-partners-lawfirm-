import React, { useId, useRef, useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FAQ_ITEMS } from '../i18n/faq';

const ZALO_URL = 'https://zalo.me/0988886447';

export default function FaqSection({ compact = false }) {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';
  const isEn = locale === 'en';
  const items = FAQ_ITEMS[locale];
  const headingId = useId();
  const detailsRefs = useRef([]);
  const [allExpanded, setAllExpanded] = useState(false);

  const syncAllExpanded = () => {
    const active = detailsRefs.current.slice(0, items.length).filter(Boolean);
    setAllExpanded(active.length > 0 && active.every((el) => el.open));
  };

  useEffect(() => {
    syncAllExpanded();
  }, [locale, items.length]);

  const handleToggleAll = () => {
    const nextOpen = !allExpanded;
    for (const el of detailsRefs.current.slice(0, items.length)) {
      if (el) el.open = nextOpen;
    }
    setAllExpanded(nextOpen);
  };

  return (
    <section
      id="cau-hoi-thuong-gap"
      aria-labelledby={headingId}
      className={`${
        compact
          ? 'py-12 sm:py-16 bg-white dark:bg-[#0B1324] border-t border-slate-200/80 dark:border-white/10'
          : 'py-16 sm:py-24 bg-[#FAF9F6] dark:bg-[#0F1A2E] border-b border-slate-200/80 dark:border-white/10'
      } scroll-mt-20 cv-auto text-left`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky editorial intro & controls */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-600 dark:text-[#7EB0E6] mb-3">
              {isEn ? 'FREQUENTLY ASKED QUESTIONS' : 'GIẢI ĐÁP THẮC MẮC'}
            </p>
            <h2
              id={headingId}
              className="text-2xl sm:text-3xl font-bold text-[#0F2144] dark:text-white tracking-tight font-serif leading-snug"
            >
              {isEn
                ? 'Common Questions on Legal Services & Fees'
                : 'Câu hỏi thường gặp về dịch vụ & chi phí'}
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn
                ? 'Key answers on fee structure, scope of support, and client confidentiality.'
                : 'Tổng hợp các câu hỏi phổ biến về thù lao, phạm vi hỗ trợ và bảo mật hồ sơ.'}
            </p>

            <div className="mt-6 flex flex-col items-start gap-5">
              <button
                type="button"
                aria-expanded={allExpanded}
                onClick={handleToggleAll}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/20 text-xs font-semibold text-[#0F2144] dark:text-slate-100 hover:border-[#1E345B] hover:bg-white dark:hover:border-[#7EB0E6] dark:hover:bg-white/[0.06] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E345B] dark:focus-visible:outline-[#7EB0E6]"
              >
                <span>
                  {allExpanded
                    ? isEn
                      ? 'Collapse all'
                      : 'Thu gọn tất cả'
                    : isEn
                      ? 'Expand all'
                      : 'Mở tất cả'}
                </span>
              </button>

              <div className="w-full pt-5 border-t border-slate-200/80 dark:border-white/10">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {isEn ? 'Have a different question?' : 'Chưa thấy câu hỏi của bạn?'}
                </p>
                <a
                  href={ZALO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E345B] hover:text-[#0F2144] dark:text-[#7EB0E6] dark:hover:text-white underline underline-offset-4 decoration-[#1E345B]/40 dark:decoration-[#7EB0E6]/40 hover:decoration-current transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E345B] dark:focus-visible:outline-[#7EB0E6] rounded"
                >
                  <span>{isEn ? 'Message via Zalo' : 'Nhắn Zalo trao đổi nhanh'}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>

          {/* Hairline accordion list */}
          <div className="lg:col-span-8">
            <div className="border-t border-b border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10">
              {items.map((item, idx) => (
                <details
                  key={idx}
                  ref={(el) => {
                    detailsRefs.current[idx] = el;
                  }}
                  onToggle={syncAllExpanded}
                  className="faq-editorial-item group border-l-2 border-transparent open:border-[#1E345B] dark:open:border-[#7EB0E6] pl-4 sm:pl-5 -ml-4 sm:-ml-5 transition-colors"
                >
                  <summary className="min-h-[44px] py-4 sm:py-5 flex items-start justify-between gap-4 cursor-pointer select-none font-semibold text-[15px] sm:text-base text-[#0F2144] dark:text-slate-100 hover:text-[#1E345B] dark:hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E345B] dark:focus-visible:outline-[#7EB0E6] rounded">
                    <span className="flex items-start gap-3 sm:gap-4 min-w-0">
                      <span
                        aria-hidden="true"
                        className="tabular-nums text-xs font-bold tracking-wider text-slate-400 dark:text-[#7EB0E6]/70 group-open:text-[#1E345B] dark:group-open:text-[#7EB0E6] pt-1 shrink-0"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="leading-snug">{item.q}</span>
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="faq-editorial-plus w-5 h-5 text-slate-500 dark:text-slate-400 group-open:text-[#1E345B] dark:group-open:text-[#7EB0E6] shrink-0 mt-0.5"
                    >
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </summary>
                  <p className="pl-7 sm:pl-8 pr-6 pb-5 pt-0.5 text-[14px] sm:text-[15px] text-slate-600 dark:text-slate-300 leading-[1.8]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
