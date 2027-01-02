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
  const [activeSlide, setActiveSlide] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const dialogRef = useRef(null);
  const credTrackRef = useRef(null);
  const credCount = bio.credentials?.length || 0;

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

  const scrollToSlide = (index) => {
    setActiveSlide(index);
    const track = credTrackRef.current;
    if (!track || !track.children[index]) return;
    track.scrollTo({ left: track.children[index].offsetLeft, behavior: 'smooth' });
  };

  useEffect(() => {
    if (credCount <= 1 || activeCred || isCarouselPaused) return;
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const isMobile = window.matchMedia('(max-width: 639px)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isMobile || prefersReduced) return;

    const timer = window.setTimeout(() => {
      const nextIndex = (activeSlide + 1) % credCount;
      scrollToSlide(nextIndex);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [activeSlide, activeCred, isCarouselPaused, credCount]);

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
                <div className="flex-1 min-w-0 flex flex-col justify-center self-stretch text-left">
                  <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2144] font-serif tracking-tight leading-tight">
                      {bio.name}
                    </h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <span className="font-semibold text-[#0F2144] dark:text-white">{bio.role}</span>
                      <span aria-hidden="true" className="mx-2 text-slate-300 dark:text-slate-600">·</span>
                      <span>{bio.locations}</span>
                    </p>
                  </div>

                  {/* Nút liên hệ tối giản */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <a
                      href={`tel:${bio.phone}`}
                      className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#0F2144] hover:bg-[#183161] text-white text-xs sm:text-sm font-semibold tracking-tight active:scale-[0.98] transition-all"
                    >
                      {bio.phoneFormatted || bio.phone}
                    </a>
                    <a
                      href={`mailto:${bio.email}`}
                      className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/15 hover:border-[#0F2144] dark:hover:border-white/30 text-[#0F2144] dark:text-slate-100 text-xs sm:text-sm font-medium tracking-tight active:scale-[0.98] transition-all"
                    >
                      {bio.email}
                    </a>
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

              {/* Cột trái (~68% width): 4 Đoạn văn bản tiểu sử trang trọng chuẩn YKVN */}
              <div className="lg:col-span-8">
                <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {(bio.paragraphs || []).map((paragraph, idx) => (
                    <p key={idx} className="text-justify sm:text-left">
                      {paragraph}
                    </p>
                  ))}
                </div>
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

        {/* Full-width YKVN-style Credentials Showcase Band */}
        {bio.credentials?.length > 0 && (
          <section className="w-full bg-[#F3F6FA] dark:bg-[#101B30] border-t border-slate-200/70 dark:border-white/10 py-14 sm:py-16 lg:py-20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="relative flex items-center justify-center">
                <span aria-hidden="true" className="hidden sm:block absolute left-0 w-2.5 h-2.5 bg-[#D32F2F]" />
                <h2 className="text-lg sm:text-xl font-semibold text-[#0F2144] dark:text-white tracking-tight text-center">
                  {lang === 'en' ? 'Credentials & Certifications' : 'Văn Bằng & Chứng Chỉ'}
                </h2>
              </div>

              <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
                <div className="lg:col-span-4 lg:border-r lg:border-slate-300/80 dark:lg:border-white/15 lg:pr-10 text-left lg:text-right space-y-6">
                  <div>
                    <p className="text-sm italic text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lang === 'en'
                        ? '“Formally trained in Economic Law and legal practice in Ho Chi Minh City.”'
                        : '“Đào tạo bài bản về Luật Kinh tế và hành nghề luật sư tại TP. Hồ Chí Minh.”'}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'en' ? '(Education & Training)' : '(Học vấn & Đào tạo)'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm italic text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lang === 'en'
                        ? '“Combining bank credit underwriting experience with document authentication and civil dossier analysis.”'
                        : '“Kết hợp nền tảng thẩm định tín dụng ngân hàng với phân tích chứng từ và hồ sơ pháp lý dân sự.”'}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'en' ? '(Practical Foundation)' : '(Kinh nghiệm thực tiễn)'}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <div
                    ref={credTrackRef}
                    onScroll={(e) => {
                      if (typeof window !== 'undefined' && window.innerWidth >= 640) return;
                      const el = e.currentTarget;
                      if (!el.clientWidth) return;
                      const idx = Math.round(el.scrollLeft / el.clientWidth);
                      if (idx !== activeSlide && idx >= 0 && idx < credCount) {
                        setActiveSlide(idx);
                      }
                    }}
                    onTouchStart={() => setIsCarouselPaused(true)}
                    onTouchEnd={() => setIsCarouselPaused(false)}
                    onTouchCancel={() => setIsCarouselPaused(false)}
                    className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar sm:grid sm:grid-cols-3 sm:gap-8 sm:overflow-visible items-start"
                  >
                    {bio.credentials.map((cred) => (
                      <button
                        key={cred.id}
                        type="button"
                        onClick={() => setActiveCred(cred)}
                        className="group w-full shrink-0 snap-center px-2 sm:w-auto sm:shrink sm:px-0 flex flex-col items-center justify-start text-center cursor-pointer active:scale-[0.985] transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2144] dark:focus-visible:outline-[#7EB0E6]"
                      >
                        <div className="h-32 sm:h-36 w-full flex items-center justify-center">
                          <img
                            src={cred.thumbSrc || cred.src}
                            alt={cred.alt}
                            width={cred.thumbWidth}
                            height={cred.thumbHeight}
                            loading="lazy"
                            decoding="async"
                            className="max-h-full max-w-full object-contain drop-shadow-[0_4px_12px_rgba(15,33,68,0.14)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.03]"
                          />
                        </div>
                        <p className="mt-4 text-center text-[11px] sm:text-xs font-bold uppercase tracking-wide text-[#0F2144] dark:text-slate-100 leading-snug max-w-[210px] mx-auto group-hover:underline underline-offset-2">
                          {cred.title}
                        </p>
                      </button>
                    ))}
                  </div>

                  {/* Mobile-only Apple-style pagination pill indicators */}
                  {credCount > 1 && (
                    <div className="flex sm:hidden items-center justify-center gap-1 mt-4">
                      {bio.credentials.map((cred, idx) => {
                        const isActive = idx === activeSlide;
                        return (
                          <button
                            key={cred.id}
                            type="button"
                            onClick={() => scrollToSlide(idx)}
                            aria-label={
                              lang === 'en'
                                ? `View credential ${idx + 1} of ${credCount}`
                                : `Xem văn bằng ${idx + 1} / ${credCount}`
                            }
                            aria-current={isActive ? 'true' : undefined}
                            className="min-h-[44px] px-1.5 inline-flex items-center justify-center cursor-pointer"
                          >
                            {isActive ? (
                              <span className="relative block w-8 h-2 rounded-full bg-slate-400/50 dark:bg-slate-600/60 overflow-hidden">
                                <span
                                  key={activeSlide}
                                  className="block w-full h-full rounded-full bg-[#0F2144] dark:bg-white cred-pill-fill"
                                  style={isCarouselPaused || activeCred ? { animationPlayState: 'paused' } : undefined}
                                />
                              </span>
                            ) : (
                              <span className="block w-2 h-2 rounded-full bg-slate-400/70 dark:bg-slate-500/70 transition-colors" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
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
