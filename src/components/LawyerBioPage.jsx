import React, { useEffect, useRef, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import { useLanguage } from '../context/LanguageContext';
import { handleSpaLink } from '../utils/router';

export default function LawyerBioPage({ onBack }) {
  const { lang, t } = useLanguage();
  const bio = t.lawyerBio;
  const [imgError, setImgError] = useState(false);
  const [activeCred, setActiveCred] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeCred && !dialog.open) {
      dialog.showModal();
    } else if (!activeCred && dialog.open) {
      dialog.close();
    }
  }, [activeCred]);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-slate-200 selection:text-slate-900">
      {/* 1. Navigation Bar */}
      <Navbar />

      {/* Main Container */}
      <main id="main-content" className="flex-grow py-8 sm:py-12 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Breadcrumb tối giản */}
          <nav aria-label="Breadcrumb" className="text-xs text-slate-600 mb-6 flex items-center gap-2">
            <a
              href="/"
              onClick={(e) => {
                if (onBack) {
                  e.preventDefault();
                  onBack();
                } else {
                  handleSpaLink(e, '/');
                }
              }}
              className="hover:text-[#0F2144] transition-colors"
            >
              {lang === 'vi' ? 'Trang chủ' : 'Home'}
            </a>
            <span>/</span>
            <span className="text-slate-700 font-medium">{lang === 'vi' ? 'Giới thiệu' : 'About'}</span>
            <span>/</span>
            <span className="text-[#0F2144] font-semibold">{bio.name}</span>
          </nav>

          {/* 2. Top Executive Split Card chuẩn mẫu YKVN */}
          <section
            aria-label={lang === 'en' ? 'Trainee Lawyer Profile' : 'Hồ sơ Luật sư tập sự'}
            className="border border-slate-200/90 shadow-sm bg-white overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">

              {/* Nửa trái (Nền trắng ~68% width): Ảnh chân dung + Tên + Thông tin chức danh & Liên hệ */}
              <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col sm:flex-row items-start gap-6 sm:gap-8 bg-white">

                {/* Ảnh chân dung luật sư (fallback monogram chữ lồng nếu lỗi tải ảnh) */}
                {imgError ? (
                  <div
                    role="img"
                    aria-label={bio.fullNameWithTitle || bio.name}
                    className="w-40 h-48 sm:w-48 sm:h-56 lg:w-52 lg:h-60 shrink-0 border border-slate-200/60 shadow-sm bg-[#0F2144] text-white flex items-center justify-center font-serif text-4xl font-bold tracking-wider select-none"
                  >
                    VH
                  </div>
                ) : (
                  <picture className="shrink-0">
                    {(!bio.avatar || bio.avatar.includes('lawyer-vo-van-hoa')) && (
                      <source srcSet="/lawyer-vo-van-hoa.webp" type="image/webp" />
                    )}
                    <img
                      src={bio.avatar || '/lawyer-vo-van-hoa.jpg'}
                      alt={bio.fullNameWithTitle || bio.name}
                      width="512"
                      height="512"
                      fetchPriority="high"
                      decoding="async"
                      className="w-40 h-48 sm:w-48 sm:h-56 lg:w-52 lg:h-60 object-cover object-top shrink-0 border border-slate-200/60 shadow-sm bg-slate-100"
                      onError={() => setImgError(true)}
                    />
                  </picture>
                )}

                {/* Thông tin chức danh & Liên hệ */}
                <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch text-left">
                  <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2144] font-serif tracking-tight leading-tight">
                      {bio.name}
                    </h1>
                  </div>

                  {/* Khối chức danh và liên hệ chuẩn YKVN */}
                  <div className="mt-6 sm:mt-10 pt-4 border-t border-slate-100 dark:border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-y-4 sm:gap-x-6 items-start text-xs sm:text-sm leading-relaxed">

                      {/* Cột 1: Chức vụ & Địa bàn hoạt động */}
                      <div className="sm:col-span-5">
                        <p className="font-bold text-[#0F2144] dark:text-white leading-snug">{bio.role}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-1.5 leading-snug">{bio.locations}</p>
                      </div>

                      {/* Cột 2: Điện thoại, Email & Zalo căn thẳng cột */}
                      <div className="sm:col-span-7 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="w-11 shrink-0 text-slate-500 dark:text-slate-400 font-medium">
                            {lang === 'vi' ? 'ĐT.' : 'Tel.'}
                          </span>
                          <a
                            href={`tel:${bio.phone}`}
                            className="inline-flex items-center py-0.5 text-[#0F2144] dark:text-slate-100 font-medium hover:underline underline-offset-2"
                          >
                            {bio.phoneFormatted || bio.phone}
                          </a>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="w-11 shrink-0 text-slate-500 dark:text-slate-400 font-medium">
                            Email
                          </span>
                          <a
                            href={`mailto:${bio.email}`}
                            className="inline-flex items-center py-0.5 text-[#0F2144] dark:text-slate-100 font-medium hover:underline underline-offset-2 break-all"
                          >
                            {bio.email}
                          </a>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="w-11 shrink-0 text-slate-500 dark:text-slate-400 font-medium">
                            Zalo
                          </span>
                          <a
                            href="https://zalo.me/0988886447"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 py-0.5 text-[#0F2144] dark:text-[#7EB0E6] font-medium hover:underline underline-offset-2"
                          >
                            <span>{lang === 'en' ? 'Message on Zalo' : 'Nhắn Zalo trực tiếp'}</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>

              </div>

              {/* Nửa phải (Nền xanh nhạt Ice Blue ~32% width): Lĩnh Vực Tư Vấn */}
              <div className="lg:col-span-4 bg-[#E8F1F7] dark:bg-[#14233C] p-6 sm:p-8 lg:p-10 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-slate-200/80 dark:border-white/10 text-left">
                <h2 className="text-base sm:text-lg font-bold text-[#0F2144] dark:text-white mb-3 sm:mb-4 tracking-tight">
                  {bio.practiceTitle || (lang === 'vi' ? 'Lĩnh Vực Tư Vấn' : 'Practice Areas')}
                </h2>

                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-snug">
                  {(bio.practiceAreas || []).map((area, idx) => (
                    <li
                      key={idx}
                      className="font-normal text-slate-700 dark:text-slate-200 hover:text-[#0F2144] dark:hover:text-[#7EB0E6] transition-colors"
                    >
                      {area}
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </section>

          {/* 3. Lower Section: Nội dung tiểu sử & Học vấn, Đoàn luật sư + CTA đặt lịch */}
          <section
            aria-label={lang === 'en' ? 'Biography & Credentials' : 'Tiểu sử và Quá trình công tác'}
            className="mt-12 sm:mt-16 text-left"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

              {/* Cột trái (~68% width): 4 Đoạn văn bản tiểu sử trang trọng chuẩn YKVN + Thư viện văn bằng */}
              <div className="lg:col-span-8">
                <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {(bio.paragraphs || []).map((paragraph, idx) => (
                    <p key={idx} className="text-justify sm:text-left">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {bio.credentials?.length > 0 && (
                  <div className="pt-8 mt-8 border-t border-slate-200/80 dark:border-white/10">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white tracking-tight">
                      {lang === 'en' ? 'Credentials & Certifications' : 'Văn Bằng & Chứng Chỉ'}
                    </h3>
                    <div className="mt-4 flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible">
                      {bio.credentials.map((cred) => (
                        <button
                          key={cred.id}
                          type="button"
                          onClick={() => setActiveCred(cred)}
                          className="group w-[74%] max-w-[280px] shrink-0 snap-start sm:w-auto sm:max-w-none sm:shrink flex flex-col items-stretch justify-start text-left cursor-pointer active:scale-[0.985] transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2144] dark:focus-visible:outline-[#7EB0E6]"
                        >
                          <div className="aspect-[4/3] w-full bg-[#FAF9F6] dark:bg-[#101B30] border border-slate-200/90 dark:border-white/10 group-hover:border-[#0F2144] dark:group-hover:border-[#7EB0E6] p-2 flex items-center justify-center overflow-hidden transition-colors">
                            <img
                              src={cred.thumbSrc || cred.src}
                              alt={cred.alt}
                              width={cred.thumbWidth}
                              height={cred.thumbHeight}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </div>
                          <p className="mt-2 text-xs font-semibold text-[#0F2144] dark:text-slate-100 leading-snug group-hover:underline underline-offset-2">
                            {cred.title}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Cột phải (~32% width): Học Vấn, Đoàn Luật Sư & CTA tư vấn */}
              <div className="lg:col-span-4 space-y-8 text-xs sm:text-sm">

                {/* Học vấn & Chứng chỉ */}
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F2144] mb-2.5 tracking-tight">
                    {bio.educationTitle || (lang === 'vi' ? 'Học Vấn & Chứng Chỉ' : 'Education & Certifications')}
                  </h3>
                  <div className="space-y-1.5 text-slate-600 leading-relaxed">
                    {(bio.educationItems || []).map((edu, idx) => (
                      <p key={idx}>{edu}</p>
                    ))}
                  </div>
                </div>

                {/* Đoàn Luật Sư và Hiệp Hội Nghề Nghiệp */}
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F2144] mb-2.5 tracking-tight">
                    {bio.barTitle || (lang === 'vi' ? 'Đoàn Luật Sư và Hiệp Hội Nghề Nghiệp' : 'Bar & Professional Associations')}
                  </h3>
                  <div className="space-y-1.5 text-slate-600 leading-relaxed">
                    {(bio.barItems || []).map((item, idx) => (
                      <p key={idx}>{item}</p>
                    ))}
                  </div>
                </div>

                {/* Nơi từng công tác */}
                {bio.experienceItems && bio.experienceItems.length > 0 && (
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0F2144] mb-2.5 tracking-tight">
                      {bio.experienceTitle || (lang === 'vi' ? 'Nơi Từng Công Tác' : 'Prior Experience')}
                    </h3>
                    <div className="space-y-1.5 text-slate-600 leading-relaxed">
                      {bio.experienceItems.map((item, idx) => (
                        <p key={idx}>{item}</p>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </div>
          </section>

        </div>
      </main>

      {/* Native dialog viewer for redacted credentials */}
      <dialog
        ref={dialogRef}
        onClose={() => setActiveCred(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setActiveCred(null);
        }}
        aria-label={activeCred?.title || (lang === 'en' ? 'Credential viewer' : 'Xem văn bằng')}
        className="apple-dialog bg-white dark:bg-[#0F1A2E] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-white/15 shadow-2xl p-0 max-w-4xl w-[94vw] backdrop:bg-[#0F2144]/75"
      >
        {activeCred && (
          <div>
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-white/10">
              <div>
                <h4 className="text-sm sm:text-base font-bold text-[#0F2144] dark:text-white leading-snug">
                  {activeCred.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveCred(null)}
                aria-label={lang === 'en' ? 'Close' : 'Đóng'}
                className="shrink-0 w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:text-[#0F2144] dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2144] dark:focus-visible:outline-[#7EB0E6]"
              >
                <span aria-hidden="true" className="text-xl leading-none">×</span>
              </button>
            </div>
            <div className="p-4 sm:p-5 bg-[#FAF9F6] dark:bg-[#0B1324]">
              <img
                src={activeCred.src}
                alt={activeCred.alt}
                width={activeCred.width}
                height={activeCred.height}
                loading="lazy"
                decoding="async"
                className="w-full max-h-[72vh] object-contain mx-auto border border-slate-200/80 dark:border-white/10 bg-white"
              />
              <p className="mt-3 text-[11px] text-center text-slate-500 dark:text-slate-400">
                {lang === 'en'
                  ? 'Selected personal identifiers have been permanently redacted for privacy.'
                  : 'Một số thông tin định danh cá nhân đã được che kín để bảo mật.'}
              </p>
            </div>
          </div>
        )}
      </dialog>

      {/* Footer & Floating Contact */}
      <Footer />
      <FloatingContact />
    </div>
  );
}
