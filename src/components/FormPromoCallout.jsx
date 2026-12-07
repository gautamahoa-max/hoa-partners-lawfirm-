import React from 'react';
import { ArrowRightIcon, FileTextIcon } from './Icons';
import { useLanguage } from '../context/LanguageContext';
import { buildShopeeUrl, getFormNicheById } from '../i18n/legalForms';
import { handleSpaLink } from '../utils/router';

export default function FormPromoCallout({ nicheId, source = 'article' }) {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';
  const niche = getFormNicheById(nicheId);

  if (!niche) return null;

  const content = niche[locale];
  const shopeeUrl = buildShopeeUrl({ campaign: niche.id, content: source });

  return (
    <aside
      aria-label={locale === 'en' ? 'Reference Printed Legal Forms' : 'Ấn phẩm biểu mẫu in sẵn'}
      className="my-8 rounded-[22px] bg-[#FAF9F6] dark:bg-[#132038] border border-slate-200/90 dark:border-white/15 p-5 sm:p-6 text-left shadow-[0_4px_20px_rgba(15,33,68,0.05)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-[#9A4A08]/10 dark:bg-[#F0C16B]/15 text-[#9A4A08] dark:text-[#F0C16B] flex items-center justify-center shrink-0">
          <FileTextIcon className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A4A08] dark:text-[#F0C16B]">
              {locale === 'en' ? 'PRINTED FORMS & CHECKLIST' : 'BIỂU MẪU IN SẴN & CHECKLIST'}
            </span>
            <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0F172A] px-2.5 py-0.5 rounded-full border border-slate-200/80 dark:border-white/10">
              {content.priceRange}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-[#0F2144] dark:text-white font-serif tracking-tight">
            {content.title}
          </h3>

          <p className="mt-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {content.calloutDesc}
          </p>

          <div className="mt-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
            <a
              href={`/bieu-mau/${niche.id}`}
              onClick={(e) => handleSpaLink(e, `/bieu-mau/${niche.id}`)}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#0F2144] hover:bg-[#162A56] dark:bg-[#2F649B] dark:hover:bg-[#3A75B3] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{locale === 'en' ? 'View Checklist & Packs' : 'Xem checklist & bảng gói'}</span>
              <ArrowRightIcon className="w-4 h-4" />
            </a>

            <a
              href={shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-slate-300 dark:border-white/20 text-[#0F2144] dark:text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>{locale === 'en' ? 'Order Printed Set on Shopee' : 'Đặt bản in trên Shopee'}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
