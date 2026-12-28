import React, { useState, useEffect, useId, useMemo } from 'react';
import { buildChecklistSummary } from '../utils/checklist';

const ZALO_URL = 'https://zalo.me/0988886447';

function loadChecked(storageKey, total) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < total);
  } catch {
    return [];
  }
}

export default function ArticleChecklist({ articleId, articleTitle, checklist, lang = 'vi' }) {
  const headingId = useId();
  const isEn = lang === 'en';
  const items = checklist?.items || [];
  const storageKey = `hoabestrong_checklist_${articleId}`;

  const [checkedIndices, setCheckedIndices] = useState([]);
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    setCheckedIndices(loadChecked(storageKey, items.length));
    setCopiedNotice(false);
  }, [storageKey, items.length]);

  const toggleItem = (idx) => {
    setCheckedIndices((prev) => {
      const next = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx].sort((a, b) => a - b);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota or private-mode errors
      }
      return next;
    });
  };

  const handleReset = () => {
    setCheckedIndices([]);
    setCopiedNotice(false);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
  };

  const summary = useMemo(
    () =>
      buildChecklistSummary({
        articleTitle: articleTitle || checklist?.title || '',
        items,
        checkedIndices,
        lang,
      }),
    [articleTitle, checklist?.title, items, checkedIndices, lang]
  );

  const handleSendZalo = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summary.message);
      }
    } catch {
      // Proceed to open Zalo even if clipboard is blocked
    }
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 3500);
    window.open(ZALO_URL, '_blank', 'noopener,noreferrer');
  };

  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby={headingId}
      className="my-12 border-t-2 border-t-[#0F2144] dark:border-t-[#7EB0E6] border-b border-b-slate-200 dark:border-b-white/10 bg-[#FAF9F6] dark:bg-[#101B30] px-5 sm:px-8 py-6 sm:py-8 print:break-inside-avoid"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A7B3E] dark:text-[#E2C27D] mb-1.5">
            {isEn ? 'DOSSIER SELF-CHECKLIST' : 'PHIẾU TỰ RÀ SOÁT HỒ SƠ'}
          </p>
          <h2
            id={headingId}
            className="text-xl sm:text-2xl font-bold font-serif text-[#0F2144] dark:text-white tracking-tight leading-snug"
          >
            {checklist.title}
          </h2>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <p
            role="status"
            aria-live="polite"
            className="text-xs sm:text-sm font-semibold tabular-nums text-[#0F2144] dark:text-[#7EB0E6]"
          >
            {isEn
              ? `${summary.checkedCount} / ${summary.total} items ready`
              : `${summary.checkedCount} / ${summary.total} mục đã chuẩn bị`}
          </p>
          {summary.checkedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-slate-500 hover:text-[#0F2144] dark:text-slate-400 dark:hover:text-white underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2144] dark:focus-visible:outline-[#7EB0E6]"
            >
              {isEn ? 'Reset' : 'Đặt lại'}
            </button>
          )}
        </div>
      </div>

      <progress
        className="article-checklist-progress mt-5 mb-4 block"
        value={summary.checkedCount}
        max={summary.total}
        aria-labelledby={headingId}
      />

      <ul className="divide-y divide-slate-200/80 dark:divide-white/10">
        {items.map((item, idx) => {
          const isChecked = checkedIndices.includes(idx);
          return (
            <li key={idx}>
              <label className="flex items-start gap-3.5 min-h-[44px] py-3 cursor-pointer select-none group">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleItem(idx)}
                  className="article-checklist-checkbox mt-1"
                />
                <span
                  aria-hidden="true"
                  className="text-xs font-bold tabular-nums tracking-wider text-slate-400 dark:text-[#7EB0E6]/60 pt-0.5 shrink-0"
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span
                  className={`text-[14px] sm:text-[15px] leading-[1.7] transition-colors ${
                    isChecked
                      ? 'line-through decoration-slate-300 dark:decoration-slate-600 text-slate-400 dark:text-slate-500'
                      : 'text-[#333333] dark:text-slate-200 group-hover:text-[#0F2144] dark:group-hover:text-white'
                  }`}
                >
                  {item}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 pt-5 border-t border-slate-200/90 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSendZalo}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#0F2144] hover:bg-[#1E345B] dark:bg-[#2F649B] dark:hover:bg-[#3A75B3] text-white text-[13px] font-semibold tracking-wide px-5 py-2.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2144] dark:focus-visible:outline-[#7EB0E6] print:hidden"
          >
            <span>
              {copiedNotice
                ? isEn
                  ? 'Copied — opening Zalo'
                  : 'Đã sao chép — đang mở Zalo'
                : isEn
                  ? 'Copy missing items & open Zalo'
                  : 'Sao chép mục còn thiếu & mở Zalo'}
            </span>
          </button>

          <a
            href={summary.mailtoHref}
            className="inline-flex items-center justify-center rounded-sm border border-[#0F2144]/30 hover:border-[#0F2144] bg-white/70 hover:bg-white dark:border-white/25 dark:bg-transparent dark:hover:border-[#7EB0E6] text-[#0F2144] dark:text-slate-100 text-[13px] font-semibold tracking-wide px-5 py-2.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2144] dark:focus-visible:outline-[#7EB0E6] print:hidden"
          >
            {isEn ? 'Send via Email' : 'Gửi qua Email'}
          </a>
        </div>
        <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 print:hidden">
          {isEn
            ? 'Unchecked items are copied automatically so you can paste them directly into Zalo.'
            : 'Các mục chưa chuẩn bị sẽ tự động sao chép vào bộ nhớ tạm để dán nhanh vào Zalo.'}
        </p>
      </div>
    </section>
  );
}
