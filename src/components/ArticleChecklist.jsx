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
      className="my-10 rounded-xl border border-slate-200/90 dark:border-white/10 bg-[#F8FAFC] dark:bg-[#111C31] p-5 sm:p-7 print:break-inside-avoid"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2
          id={headingId}
          className="text-lg sm:text-xl font-bold font-serif text-[#1E345B] dark:text-white"
        >
          {checklist.title}
        </h2>
        <div className="flex items-center gap-3">
          <p
            role="status"
            aria-live="polite"
            className="text-xs sm:text-sm font-semibold text-[#1E345B] dark:text-[#7EB0E6]"
          >
            {isEn
              ? `Prepared ${summary.checkedCount}/${summary.total} items`
              : `Đã chuẩn bị ${summary.checkedCount}/${summary.total} mục`}
          </p>
          {summary.checkedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-slate-500 hover:text-[#1E345B] dark:text-slate-400 dark:hover:text-white underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E345B] dark:focus-visible:outline-[#7EB0E6] rounded"
            >
              {isEn ? 'Reset' : 'Đặt lại'}
            </button>
          )}
        </div>
      </div>

      <progress
        className="article-checklist-progress mb-5 block"
        value={summary.checkedCount}
        max={summary.total}
        aria-labelledby={headingId}
      />

      <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
        {items.map((item, idx) => {
          const isChecked = checkedIndices.includes(idx);
          return (
            <li key={idx}>
              <label className="flex items-start gap-3 min-h-[44px] py-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleItem(idx)}
                  className="article-checklist-checkbox mt-0.5"
                />
                <span
                  className={`text-[14px] sm:text-[15px] leading-relaxed transition-colors ${
                    isChecked
                      ? 'line-through text-slate-400 dark:text-slate-500'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {item}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSendZalo}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E345B] hover:bg-[#152644] dark:bg-[#2F649B] dark:hover:bg-[#3A75B3] text-white text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E345B] dark:focus-visible:outline-[#7EB0E6] print:hidden"
        >
          <span>
            {copiedNotice
              ? isEn
                ? 'Copied — opening Zalo'
                : 'Đã sao chép — mở Zalo'
              : isEn
                ? 'Copy missing list & open Zalo'
                : 'Sao chép danh sách còn thiếu & mở Zalo'}
          </span>
        </button>

        <a
          href={summary.mailtoHref}
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:border-[#1E345B] hover:text-[#1E345B] dark:hover:border-[#7EB0E6] dark:hover:text-[#7EB0E6] text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E345B] dark:focus-visible:outline-[#7EB0E6] print:hidden"
        >
          {isEn ? 'Send via Email' : 'Gửi qua Email'}
        </a>
      </div>
    </section>
  );
}
