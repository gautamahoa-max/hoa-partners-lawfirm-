import React, { useState, useEffect } from 'react';
import { 
  PhoneIcon, 
  CheckCircleIcon,
  ZaloIcon,
} from './Icons';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingContact from './FloatingContact';
import { useLanguage } from '../context/LanguageContext';
import {
  purgeLegacySensitiveStorage,
  sanitizeInput,
  isValidPhone,
  isValidEmail,
  checkRateLimit,
  recordSubmissionTimestamp,
} from '../utils/security';
import { buildZaloContextMessage } from '../utils/formatters';
import {
  submitConsultation,
  submitConsultationViaApi,
  notifyTelegramConsultation,
  CONSENT_DOCUMENT_VERSION,
} from '../services/consultations';

const PdfConsentModal = React.lazy(() => import('./PdfConsentModal'));

export default function ContactPage({ onBack }) {
  const { lang, setLang, t } = useLanguage();
  const contact = t.contactPage;
  const formT = contact.form;

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    notes: '',
    consent: false,
    consentAcceptedAt: '',
    botField: '', // Honeypot anti-bot trap
  });

  const [selectedService, setSelectedService] = useState(null);
  const [leadSource, setLeadSource] = useState('web_contact_form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedConsentNumber, setSubmittedConsentNumber] = useState('');
  const [submittedSummary, setSubmittedSummary] = useState({ fullName: '', notes: '' });
  const [zaloCopied, setZaloCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitFailed, setSubmitFailed] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    purgeLegacySensitiveStorage();
    try {
      const prefillService = sessionStorage.getItem('hp_prefill_service');
      if (prefillService) {
        sessionStorage.removeItem('hp_prefill_service');
        try {
          const parsed = JSON.parse(prefillService);
          const cleanLabel = sanitizeInput(parsed?.label || '', 100).trim();
          const cleanFee = sanitizeInput(parsed?.fee || '', 60).trim();
          if (cleanLabel) {
            setSelectedService({ label: cleanLabel, fee: cleanFee });
          }
        } catch {
          const cleanLabel = sanitizeInput(prefillService, 100).trim();
          if (cleanLabel) {
            setSelectedService({ label: cleanLabel, fee: '' });
          }
        }
      }
      const prefillNotes = sessionStorage.getItem('hp_prefill_notes');
      if (prefillNotes) {
        sessionStorage.removeItem('hp_prefill_notes');
        setFormData((prev) => ({
          ...prev,
          notes: prefillNotes.slice(0, 2000),
        }));
      }
      const prefillSource = sessionStorage.getItem('hp_prefill_source');
      if (prefillSource) {
        sessionStorage.removeItem('hp_prefill_source');
        const cleanSource = sanitizeInput(prefillSource, 100).trim();
        if (cleanSource) setLeadSource(cleanSource);
      }
    } catch {
      // Ignore storage read errors in restricted contexts
    }
  }, []);

  useEffect(() => {
    if (!showPrivacyModal) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowPrivacyModal(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPrivacyModal]);

  const toggleConsent = () => {
    setFormData((prev) => {
      const next = !prev.consent;
      return {
        ...prev,
        consent: next,
        consentAcceptedAt: next ? new Date().toISOString() : '',
      };
    });
    if (errorMessage) setErrorMessage('');
    if (submitFailed) setSubmitFailed(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
        ...(name === 'consent'
          ? { consentAcceptedAt: checked ? new Date().toISOString() : '' }
          : {}),
      }));
    } else {
      const maxLen =
        name === 'fullName'
          ? 120
          : name === 'phone'
            ? 20
            : name === 'email'
              ? 150
              : name === 'botField'
                ? 100
                : 2000;
      setFormData((prev) => ({ ...prev, [name]: value.slice(0, maxLen) }));
    }
    if (errorMessage) setErrorMessage('');
    if (submitFailed) setSubmitFailed(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Honeypot check: if hidden botField is filled, silently drop
    if (formData.botField) {
      setIsSubmitted(true);
      return;
    }

    const cleanName = sanitizeInput(formData.fullName, 120).trim();
    const cleanPhone = sanitizeInput(formData.phone, 20).trim();
    const cleanEmail = sanitizeInput(formData.email, 150).trim();
    const cleanNotes = sanitizeInput(formData.notes, 2000).trim();

    if (!cleanName || !cleanPhone || !cleanNotes) {
      setErrorMessage(formT.errorEmpty);
      return;
    }

    if (!isValidPhone(cleanPhone)) {
      setErrorMessage(
        lang === 'vi'
          ? 'Vui lòng nhập số điện thoại hợp lệ (từ 9 đến 15 chữ số).'
          : 'Please enter a valid phone number (9 to 15 digits).'
      );
      return;
    }

    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setErrorMessage(
        lang === 'vi'
          ? 'Vui lòng nhập địa chỉ Email hợp lệ hoặc để trống.'
          : 'Please enter a valid email address or leave it blank.'
      );
      return;
    }

    if (!formData.consent) {
      setErrorMessage(formT.errorConsent);
      return;
    }

    // 2. Rate limit check
    const rateStatus = checkRateLimit();
    if (!rateStatus.allowed) {
      setErrorMessage(
        rateStatus.reason === 'cooldown'
          ? lang === 'vi'
            ? `Vui lòng đợi ${rateStatus.waitSeconds} giây trước khi gửi yêu cầu tiếp theo.`
            : `Please wait ${rateStatus.waitSeconds} seconds before submitting another request.`
          : lang === 'vi'
            ? 'Bạn đã đạt giới hạn gửi yêu cầu trong phiên làm việc này. Vui lòng liên hệ trực tiếp qua Hotline.'
            : 'Maximum submissions reached for this session. Please call our Hotline directly.'
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSubmitFailed(false);

    try {
      const payload = {
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        service: selectedService ? selectedService.label : '',
        notes: cleanNotes,
        lang,
        source: leadSource,
        consent: Boolean(formData.consent),
        consentVersion: CONSENT_DOCUMENT_VERSION,
        consentAcceptedAt: formData.consentAcceptedAt || new Date().toISOString(),
        botField: formData.botField || '',
      };

      const apiResult = await submitConsultationViaApi(payload);
      let submissionResult = apiResult;
      const usedServerMode = Boolean(apiResult?.ok && apiResult?.mode === 'server');

      if (!usedServerMode) {
        submissionResult = await submitConsultation(payload);
      }

      setSubmittedConsentNumber(submissionResult?.consentNumber || '');
      setSubmittedSummary({ fullName: cleanName, notes: cleanNotes });
      setZaloCopied(false);
      recordSubmissionTimestamp();
      setIsSubmitted(true);

      if (!usedServerMode) {
        void notifyTelegramConsultation({
          fullName: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          service: selectedService ? selectedService.label : '',
          source: leadSource,
          lang,
          consentNumber: submissionResult?.consentNumber || '',
        });
      }
    } catch (err) {
      console.error('Lỗi gửi yêu cầu tư vấn:', err);
      setSubmitFailed(true);
      setErrorMessage(
        lang === 'vi'
          ? 'Không thể gửi yêu cầu tư vấn lúc này do lỗi kết nối. Quý khách vui lòng thử lại hoặc gọi ngay Hotline 24/7: 098.888.6447.'
          : 'Unable to submit your consultation request due to a connection error. Please try again or call our 24/7 Hotline: +84 98.888.6447.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenZalo = async () => {
    const summary = buildZaloContextMessage({
      fullName: submittedSummary.fullName,
      consentNumber: submittedConsentNumber,
      notes: submittedSummary.notes,
      lang,
    });
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(summary);
        setZaloCopied(true);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    }
    window.open('https://zalo.me/0988886447', '_blank', 'noopener,noreferrer');
  };

  const handleReset = () => {
    setFormData({
      fullName: '',
      phone: '',
      email: '',
      notes: '',
      consent: false,
      consentAcceptedAt: '',
      botField: '',
    });
    setSelectedService(null);
    setLeadSource('web_contact_form');
    setIsSubmitted(false);
    setSubmittedConsentNumber('');
    setSubmittedSummary({ fullName: '', notes: '' });
    setZaloCopied(false);
    setErrorMessage('');
    setSubmitFailed(false);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-slate-200 selection:text-slate-900">
      
      {/* 1. Header & Navigation Bar chuẩn như ảnh 2 */}
      <Navbar />

      {/* Main Content */}
      <main id="main-content" className="flex-grow">
        
        {/* Header tinh gọn */}
        <section className="bg-[#FAF9F6] border-b border-slate-200 py-10 sm:py-14 text-center">
          <div className="max-w-2xl mx-auto px-4 sm:px-6">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2144] tracking-tight">
              {contact.title}
            </h1>
          </div>
        </section>

        {/* Khung Bảng Form Tiếp Nhận Căn Giữa (Chỉ 3 trường: Họ tên, Số điện thoại, Nội dung vụ việc) */}
        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-2xl mx-auto px-4 sm:px-6">
            
            {isSubmitted ? (
              /* Màn hình gửi thành công tinh gọn, hiện đại */
              <div className="bg-white border border-slate-200/90 rounded-2xl p-8 sm:p-10 text-center shadow-[0_4px_24px_rgba(15,33,68,0.05)] animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 mx-auto mb-5">
                  <CheckCircleIcon className="w-6 h-6" />
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-[#0F2144] tracking-tight">
                  {formT.successTitle}
                </h2>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                  {formT.successSubtitle}
                </p>
                {submittedConsentNumber && (
                  <p className="mt-3 inline-block px-3.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono font-semibold text-[#0F2144]">
                    {lang === 'en' ? 'Consent Letter Ref. No.: ' : 'Số Thư chấp thuận: '}
                    {submittedConsentNumber}
                  </p>
                )}

                {/* Thanh liên hệ khẩn cấp & chuyển nhanh Zalo kèm tóm tắt */}
                <div className="mt-7 pt-6 border-t border-slate-100 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenZalo}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0068FF] text-white text-xs sm:text-sm font-semibold hover:bg-blue-600 transition-all shadow-sm cursor-pointer"
                  >
                    <ZaloIcon className="w-4 h-4 text-white" />
                    <span>
                      {zaloCopied
                        ? lang === 'en'
                          ? 'Summary Copied • Open Zalo'
                          : 'Đã chép tóm tắt • Mở Zalo'
                        : lang === 'en'
                          ? 'Copy Summary & Open Zalo'
                          : 'Sao chép tóm tắt & Mở Zalo'}
                    </span>
                  </button>

                  <a
                    href="tel:0988886447"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2144] text-white text-xs sm:text-sm font-semibold hover:bg-[#162A56] transition-all shadow-sm"
                  >
                    <PhoneIcon className="w-4 h-4 text-amber-400" />
                    <span>
                      {formT.successHotlineNote} {lang === 'en' ? '+84 98.888.6447' : '098.888.6447'}
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0F2144] transition-all cursor-pointer"
                  >
                    {formT.resetBtn}
                  </button>
                </div>
              </div>
            ) : (
              /* Bảng Form tiếp nhận thông tin chuẩn 3 trường */
              <div className="bg-[#FAF9F6] border border-slate-200/90 rounded-2xl p-6 sm:p-9 shadow-sm text-left">
                <div className="border-b border-slate-200 pb-4 mb-6">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-widest font-mono block">
                    {formT.legend}
                  </span>
                  <h2 className="text-lg font-bold text-[#0F2144] mt-1">
                    {lang === 'vi' ? 'Tiếp nhận thông tin vụ việc sơ bộ' : 'Preliminary Case Intake'}
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {selectedService && (
                    <div
                      data-testid="selected-service-badge"
                      className="flex items-start justify-between gap-3 rounded-xl bg-[#EEF3FA] border border-[#0F2144]/20 px-4 py-3 text-left"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <span className="block text-xs font-bold uppercase tracking-wider text-[#0F2144]/75">
                          {lang === 'en' ? 'Selected Service' : 'Dịch vụ đang quan tâm'}
                        </span>
                        <p className="text-sm font-bold text-[#0F2144] break-words">
                          {selectedService.label}
                        </p>
                        {selectedService.fee && (
                          <p className="text-xs text-slate-600">{selectedService.fee}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedService(null);
                          setLeadSource('web_contact_form');
                        }}
                        aria-label={lang === 'en' ? 'Remove selected service' : 'Bỏ chọn dịch vụ'}
                        className="shrink-0 w-7 h-7 rounded-lg text-slate-600 hover:text-[#0F2144] hover:bg-white/80 flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  {/* Honeypot field ẩn để chống bot tự động spam */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="botField">Do not fill this out if you are human</label>
                    <input
                      id="botField"
                      type="text"
                      name="botField"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.botField}
                      onChange={handleChange}
                    />
                  </div>

                  {/* 1. Họ và tên */}
                  <div>
                    <label htmlFor="contact-fullName" className="block text-xs font-bold text-[#0F2144] uppercase tracking-wider mb-1.5">
                      {formT.nameLabel} <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-fullName"
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder={formT.namePlaceholder}
                      maxLength={120}
                      autoComplete="name"
                      aria-required="true"
                      required
                      className="w-full px-4 py-3 text-xs sm:text-sm rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2144] focus:border-transparent transition-all placeholder:text-slate-600"
                    />
                  </div>

                  {/* 2. Số điện thoại */}
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-bold text-[#0F2144] uppercase tracking-wider mb-1.5">
                      {formT.phoneLabel} <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder={formT.phonePlaceholder}
                      maxLength={20}
                      autoComplete="tel"
                      inputMode="tel"
                      aria-required="true"
                      required
                      className="w-full px-4 py-3 text-xs sm:text-sm rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2144] focus:border-transparent transition-all placeholder:text-slate-600"
                    />
                  </div>

                  {/* 2b. Email (tùy chọn) */}
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-bold text-[#0F2144] uppercase tracking-wider mb-1.5">
                      {formT.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder={formT.emailPlaceholder}
                      maxLength={150}
                      autoComplete="email"
                      inputMode="email"
                      className="w-full px-4 py-3 text-xs sm:text-sm rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2144] focus:border-transparent transition-all placeholder:text-slate-600"
                    />
                  </div>

                  {/* 3. Nội dung vụ việc */}
                  <div>
                    <label htmlFor="contact-notes" className="block text-xs font-bold text-[#0F2144] uppercase tracking-wider mb-1.5">
                      {formT.notesLabel} <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="contact-notes"
                      rows={5}
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder={formT.notesPlaceholder}
                      maxLength={2000}
                      aria-required="true"
                      required
                      className="w-full px-4 py-3 text-xs sm:text-sm rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2144] focus:border-transparent transition-all placeholder:text-slate-600 leading-relaxed"
                    ></textarea>
                  </div>

                  {/* 4. Ô đồng ý xử lý dữ liệu cá nhân (mặc định không tick sẵn) */}
                  <div className="rounded-xl bg-white border border-slate-200/90 p-3.5 sm:p-4 hover:border-slate-300 transition-colors">
                    <div className="flex items-start gap-3">
                      <button
                        id="contact-agreement"
                        type="button"
                        role="checkbox"
                        aria-checked={formData.consent}
                        aria-labelledby="contact-agreement-label"
                        onClick={toggleConsent}
                        style={{
                          width: '22px',
                          height: '22px',
                          minWidth: '22px',
                          borderWidth: '2px',
                          borderStyle: 'solid',
                          borderColor: '#0F2144',
                          borderRadius: '5px',
                          backgroundColor: formData.consent ? '#0F2144' : '#FFFFFF',
                        }}
                        className="mt-0.5 flex shrink-0 items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F2144]/35 focus:ring-offset-1 cursor-pointer"
                      >
                        {formData.consent && (
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          >
                            <path
                              d="M3.5 8.5L6.5 11.5L12.5 4.5"
                              stroke="#FFFFFF"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </button>
                      <div id="contact-agreement-label" className="text-xs text-slate-700 leading-relaxed text-left">
                        <span onClick={toggleConsent} className="cursor-pointer">
                          {formT.consentPrefix}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowPrivacyModal(true)}
                          className="inline text-left font-semibold text-[#0F2144] underline underline-offset-2 hover:text-amber-700 cursor-pointer"
                        >
                          {formT.consentLinkText}
                        </button>
                        <span onClick={toggleConsent} className="cursor-pointer">
                          {formT.consentSuffix}
                        </span>
                      </div>
                    </div>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium space-y-1.5"
                    >
                      <p>{errorMessage}</p>
                      {submitFailed && (
                        <p>
                          {lang === 'vi' ? 'Hỗ trợ khẩn cấp 24/7: ' : '24/7 Urgent Hotline: '}
                          <a
                            href="tel:0988886447"
                            className="font-bold underline text-red-900 hover:text-red-700"
                          >
                            {lang === 'en' ? '+84 98.888.6447' : '098.888.6447'}
                          </a>
                        </p>
                      )}
                    </div>
                  )}

                  {/* Nút gửi yêu cầu tư vấn hiện đại */}
                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group relative overflow-hidden w-full py-4 px-6 rounded-xl bg-gradient-to-r from-[#0F2144] via-[#162A56] to-[#0F2144] text-white font-bold text-sm sm:text-base shadow-[0_4px_20px_rgba(15,33,68,0.18),inset_0_1px_0_rgba(255,255,255,0.18)] hover:shadow-[0_8px_28px_rgba(15,33,68,0.28)] hover:via-[#1B3368] active:scale-[0.99] active:translate-y-[1px] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {/* Hiệu ứng quét sáng (Shimmer Sweep) khi hover */}
                      <span className="absolute inset-0 w-1/3 h-full bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[400%] transition-transform duration-1000 ease-out pointer-events-none" />

                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-amber-300" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          <span className="tracking-wide">{formT.submittingBtn}</span>
                        </>
                      ) : (
                        <>
                          <span className="tracking-wide">{formT.submitBtn}</span>
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white/10 text-amber-300 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all duration-300 shrink-0">
                            <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="22" y1="2" x2="11" y2="13" />
                              <polygon points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        </section>

      </main>

      {/* Footer & Floating Contact Button */}
      <Footer />
      <FloatingContact />

      {showPrivacyModal && (
        <React.Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-xl px-5 py-3 text-xs sm:text-sm font-medium text-[#0F2144] shadow-lg">
                {lang === 'en' ? 'Opening document...' : 'Đang mở văn bản PDF...'}
              </div>
            </div>
          }
        >
          <PdfConsentModal
            lang={lang}
            formT={formT}
            consentAcceptedAt={formData.consentAcceptedAt}
            onClose={() => setShowPrivacyModal(false)}
            onAgree={() => {
              setFormData((prev) => ({
                ...prev,
                consent: true,
                consentAcceptedAt: new Date().toISOString(),
              }));
              if (errorMessage) setErrorMessage('');
              setShowPrivacyModal(false);
            }}
          />
        </React.Suspense>
      )}

    </div>
  );
}
