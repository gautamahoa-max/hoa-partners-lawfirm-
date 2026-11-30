import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import FaqSection from './FaqSection';
import { useLanguage } from '../context/LanguageContext';
import { FEE_CATEGORIES, FEE_SCHEDULE_ITEMS } from '../i18n/feeSchedule';
import { navigate } from '../utils/router';

const CATEGORY_BADGES = {
  advisory: { vi: 'Tư vấn & Soạn thảo', en: 'Advisory & Drafting' },
  representation: { vi: 'Đại diện Ngoài tố tụng', en: 'Pre-Litigation' },
  litigation: { vi: 'Tranh tụng tại Tòa án', en: 'Court Litigation' },
};

function formatDisplayFee(feeText, locale, unit = '') {
  const lower = String(feeText || '').toLowerCase();
  if (!feeText || lower.includes('thỏa thuận') || lower.includes('agreement')) {
    return feeText;
  }
  const currency = locale === 'vi' ? 'VNĐ' : 'VND';
  return `${feeText} ${currency}${unit || ''}`;
}

export default function FeeSchedulePage() {
  const { lang } = useLanguage();
  const locale = lang === 'en' ? 'en' : 'vi';

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FEE_SCHEDULE_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const inService = item.service[locale].toLowerCase().includes(q);
      const inFee = item.fee[locale].toLowerCase().includes(q);
      const inNote = item.note[locale].toLowerCase().includes(q);
      const inStt = String(item.stt).includes(q);
      return inService || inFee || inNote || inStt;
    });
  }, [activeCategory, searchQuery, locale]);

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
    <div className="min-h-screen bg-[#F5F5F7] text-slate-900 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-900 overflow-x-hidden">
      <Navbar />

      <main id="main-content" className="flex-grow">
        {/* Editorial Header Band */}
        <section className="bg-[#FAF9F6] border-b border-slate-200/80 py-12 sm:py-16 text-left">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-600 mb-3 ykvn-accent-block">
                {locale === 'vi' ? 'BIỂU PHÍ DỊCH VỤ PHÁP LÝ' : 'ATTORNEY FEE SCHEDULE'}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#0F2144] font-serif tracking-tight leading-[1.2]">
                {locale === 'vi' ? 'Bảng giá dịch vụ luật sư' : 'Legal Service Fee Schedule'}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                {locale === 'vi'
                  ? 'Mức thù lao tham chiếu theo Điều 55 Luật Luật sư, chưa bao gồm thuế GTGT (VAT), án phí/lệ phí Nhà nước và công tác phí ngoại tỉnh; miễn công tác phí nội tỉnh tại TP.HCM và Đắk Lắk. Báo phí chính thức được xác nhận bằng văn bản trước khi ký Hợp đồng dịch vụ pháp lý.'
                  : 'Reference attorney honoraria under Article 55 of the Law on Lawyers, excluding VAT, statutory court/government fees, and inter-provincial travel; no local travel fee applies within Ho Chi Minh City and Dak Lak. Binding quotes are confirmed in writing prior to signing a Legal Service Contract.'}
              </p>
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
                  {locale === 'vi' ? 'Hiển thị toàn bộ 20 dịch vụ' : 'Show All 20 Services'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {filteredItems.map((item) => {
                  const categoryLabel = CATEGORY_BADGES[item.category]?.[locale] || '';
                  return (
                    <article
                      key={item.stt}
                      className="rounded-[22px] bg-white p-6 sm:p-8 border border-slate-200/70 shadow-[0_2px_16px_rgba(15,33,68,0.04)] hover:shadow-[0_14px_36px_rgba(15,33,68,0.09)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                            {categoryLabel}
                          </span>
                          <span className="tabular-nums text-xs font-bold text-slate-600">
                            {String(item.stt).padStart(2, '0')}
                          </span>
                        </div>

                        <h2 className="mt-3 text-base sm:text-lg font-bold text-[#0F2144] leading-snug tracking-tight">
                          {item.service[locale]}
                        </h2>

                        {item.note[locale] && (
                          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                            {item.note[locale]}
                          </p>
                        )}
                      </div>

                      <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                            {locale === 'vi' ? 'Mức phí tham khảo' : 'Reference Fee'}
                          </span>
                          <span className="mt-0.5 block text-lg sm:text-xl font-extrabold text-[#0F2144] tracking-tight tabular-nums">
                            {formatDisplayFee(item.fee[locale], locale, item.unit?.[locale])}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRequestQuote(item)}
                          className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#0F2144] hover:bg-[#183161] text-white text-xs font-semibold tracking-wide active:scale-[0.98] transition-all shrink-0 cursor-pointer"
                        >
                          {locale === 'vi' ? 'Đăng ký' : 'Inquire'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Billing & Payment Transparency Principles */}
            <div className="mt-10 sm:mt-12">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F2144] font-serif tracking-tight mb-5">
                {locale === 'vi'
                  ? 'Nguyên tắc báo phí & thanh toán minh bạch'
                  : 'Transparent Billing & Payment Principles'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                <article className="rounded-[22px] bg-white p-6 border border-slate-200/70 shadow-[0_2px_16px_rgba(15,33,68,0.04)]">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700">01</p>
                  <h3 className="mt-2 text-base font-bold text-[#0F2144] leading-snug">
                    {locale === 'vi'
                      ? 'Thuế GTGT (VAT) & Chi phí ngoài thù lao'
                      : 'VAT & Non-Attorney Disbursements'}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {locale === 'vi'
                      ? 'Biểu phí là thù lao luật sư (chưa bao gồm VAT). Tách bạch án phí theo Nghị quyết 326/2016/UBTVQH14, lệ phí công chứng, thừa phát lại, đo đạc và định giá theo chứng từ thực tế.'
                      : 'Published ranges cover attorney fees only (excl. VAT). Statutory court fees under Res. 326/2016/UBTVQH14, notary, bailiff, survey, and valuation charges are separated by actual receipts.'}
                  </p>
                </article>

                <article className="rounded-[22px] bg-white p-6 border border-slate-200/70 shadow-[0_2px_16px_rgba(15,33,68,0.04)]">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700">02</p>
                  <h3 className="mt-2 text-base font-bold text-[#0F2144] leading-snug">
                    {locale === 'vi'
                      ? 'Thanh toán 3 đợt & Khấu trừ 100%'
                      : '3-Installment Schedule & 100% Credit'}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {locale === 'vi'
                      ? 'Án tố tụng phân kỳ linh hoạt 3 đợt: 40%–50% khi ký Hợp đồng, 30% khi Tòa thụ lý/hòa giải và 20%–30% trước phiên tòa. Khấu trừ 100% phí tư vấn ban đầu khi ký Hợp đồng.'
                      : 'Litigation engagements follow 3 stages: 40%–50% on signing, 30% upon court docket/mediation, and 20%–30% pre-trial. Initial consultation fees are 100% credited upon contract signing.'}
                  </p>
                </article>

                <article className="rounded-[22px] bg-white p-6 border border-slate-200/70 shadow-[0_2px_16px_rgba(15,33,68,0.04)]">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700">03</p>
                  <h3 className="mt-2 text-base font-bold text-[#0F2144] leading-snug">
                    {locale === 'vi'
                      ? 'Công tác phí & Ưu đãi tiếp cấp'
                      : 'Travel Expenses & Appellate Discount'}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {locale === 'vi'
                      ? 'Miễn công tác phí nội tỉnh tại TP.HCM và Đắk Lắk; đi tỉnh ngoài thỏa thuận trước theo chứng từ hoặc khoán. Giảm 30%–40% phí phúc thẩm nếu đã đồng hành từ cấp sơ thẩm.'
                      : 'No local travel fees within HCMC or Dak Lak; inter-provincial travel is agreed upfront at receipt cost or flat allowance. Enjoy 30%–40% off appellate fees when retained since trial.'}
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>

        <FaqSection compact />
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
