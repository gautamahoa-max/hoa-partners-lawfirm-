import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { handleSpaLink, navigate } from '../utils/router';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { t, lang } = useLanguage();
  const footer = t.footer;

  const copyrightText = footer.copyright.replace('{year}', currentYear);

  return (
    <footer id="lien-he" className="bg-white text-slate-900 pt-16 pb-12 border-t border-slate-200/90 scroll-mt-10 cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Phần trên: Thương hiệu bên trái & Các liên kết tối giản bên phải kiểu Cravath */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10 text-left">

          {/* Cột trái: Tên hãng luật sang trọng & Địa chỉ các văn phòng */}
          <div className="max-w-xl">
            <div className="flex items-center gap-3.5 mb-3">
              <div className="w-12 h-12 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0 shadow-sm border border-slate-200/80">
                <picture className="w-full h-full block">
                  <source srcSet="/logo-hqvn-emblem.webp" type="image/webp" />
                  <img
                    src="/logo-hqvn-emblem.png"
                    alt={lang === 'en' ? 'Hoa Quyen Law Firm LLC (HQVN) Emblem' : 'Biểu trưng Công ty Luật TNHH Hoà Quyên (HQVN)'}
                    width="44"
                    height="44"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </picture>
              </div>
              <div>
                <p className="text-2xl sm:text-[1.75rem] font-bold text-[#0F2144] tracking-tight leading-snug">
                  {footer.firmTitle}
                </p>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-600 mt-0.5">
                  {footer.firmSubtitle}
                </p>
              </div>
            </div>

            {/* Khối địa chỉ Trụ sở chính & Văn phòng đại diện chuẩn pháp lý */}
            <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-2.5 text-xs sm:text-[13px]">
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                <span className="font-bold text-[#0F2144] uppercase tracking-wider shrink-0">
                  • {footer.headquartersLabel || 'Trụ sở chính:'}
                </span>
                <span className="text-slate-600 leading-relaxed font-normal">
                  {footer.headquartersAddress}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                <span className="font-bold text-[#0F2144] uppercase tracking-wider shrink-0">
                  • {footer.repOfficeLabel || 'Văn phòng đại diện:'}
                </span>
                <span className="text-slate-600 leading-relaxed font-normal">
                  {footer.repOfficeAddress}
                </span>
              </div>
            </div>
          </div>

          {/* Cột phải: Các liên kết chữ hoa tinh giản (Cravath style) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-16 gap-y-4 text-xs font-semibold tracking-wider uppercase text-[#0F2144]">
            <div>
              <a
                href="tel:0988886447"
                className="hover:underline underline-offset-4 transition-all block"
              >
                {footer.call}
              </a>
            </div>

            <div>
              <a
                href="/#linh-vuc"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  navigate('/#linh-vuc');
                }}
                className="hover:underline underline-offset-4 transition-all text-left block"
              >
                {footer.practice}
              </a>
            </div>

            <div>
              <a
                href="/bang-gia"
                onClick={(e) => handleSpaLink(e, '/bang-gia')}
                className="hover:underline underline-offset-4 transition-all text-left block"
              >
                {footer.pricing || (lang === 'vi' ? 'BẢNG GIÁ & THÙ LAO' : 'FEE SCHEDULE')}
              </a>
            </div>

            <div>
              <a
                href="/luat-su"
                onClick={(e) => handleSpaLink(e, '/luat-su')}
                className="hover:underline underline-offset-4 transition-all text-left block"
              >
                {footer.about}
              </a>
            </div>

            <div>
              <a
                href="/kien-thuc-phap-luat"
                onClick={(e) => handleSpaLink(e, '/kien-thuc-phap-luat')}
                className="hover:underline underline-offset-4 transition-all text-left block"
              >
                {footer.knowledge || (lang === 'vi' ? 'KIẾN THỨC PHÁP LUẬT' : 'LEGAL KNOWLEDGE')}
              </a>
            </div>

            <div>
              <a
                href="/lien-he"
                onClick={(e) => handleSpaLink(e, '/lien-he')}
                className="hover:underline underline-offset-4 transition-all text-left block"
              >
                {footer.contact || (lang === 'vi' ? 'LIÊN HỆ TRỰC TIẾP' : 'DIRECT CONTACT')}
              </a>
            </div>
          </div>

        </div>

        {/* Đường kẻ ngang hairline kiểu Cravath */}
        <div className="border-t border-[#0F2144]/30 mt-14 mb-6" />

        {/* Dòng ghi chú bản quyền và thông cáo pháp lý dưới cùng kiểu Cravath */}
        <div className="space-y-3 text-left">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 font-medium">
            <p>{copyrightText}</p>
            <div className="flex flex-wrap items-center gap-4 uppercase tracking-wider font-semibold text-[#0F2144]">
              <a
                href="/chinh-sach-bao-mat"
                onClick={(e) => handleSpaLink(e, '/chinh-sach-bao-mat')}
                className="py-1 hover:underline underline-offset-4 transition-colors"
              >
                {footer.privacyLink || (lang === 'en' ? 'PRIVACY POLICY' : 'CHÍNH SÁCH BẢO MẬT')}
              </a>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <a
                href="/dieu-khoan-su-dung"
                onClick={(e) => handleSpaLink(e, '/dieu-khoan-su-dung')}
                className="py-1 hover:underline underline-offset-4 transition-colors"
              >
                {footer.termsLink || (lang === 'en' ? 'TERMS & DISCLAIMER' : 'ĐIỀU KHOẢN & MIỄN TRỪ')}
              </a>
            </div>
          </div>
          {footer.disclaimer && (
            <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed max-w-4xl">
              {footer.disclaimer}
            </p>
          )}
        </div>

      </div>
    </footer>
  );
}
