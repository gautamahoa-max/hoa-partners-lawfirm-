import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import LegalCalculator from './components/LegalCalculator';
import FaqSection from './components/FaqSection';
import LocationSection from './components/LocationSection';
import Footer from './components/Footer';
import FloatingContact from './components/FloatingContact';
import { purgeLegacySensitiveStorage } from './utils/security';

const LawyerBioPage = React.lazy(() => import('./components/LawyerBioPage'));
const ContactPage = React.lazy(() => import('./components/ContactPage'));
const LegalKnowledgePage = React.lazy(() => import('./components/LegalKnowledgePage'));
const FeeSchedulePage = React.lazy(() => import('./components/FeeSchedulePage'));
const LegalPolicyPage = React.lazy(() => import('./components/LegalPolicyPage'));
const AdminPage = React.lazy(() => import('./components/AdminPage'));

const ROUTE_META = {
  home: {
    vi: {
      title: 'Công ty Luật TNHH Hoà và Cộng sự | Hãng Luật Tranh Tụng & Tư Vấn Pháp Luật Dân Sự',
      description:
        'Công ty Luật TNHH Hoà và Cộng sự - Luật sư Võ Văn Hoà. Chuyên sâu Tranh tụng Dân sự tại Tòa án các cấp, Đất đai & Bất động sản, Thừa kế di sản, Hợp đồng dân sự và Hôn nhân gia đình tại TP.HCM & Đắk Lắk.',
    },
    en: {
      title: 'Hoa & Associates Law Firm LLC | Civil Litigation & Legal Advisory Practice',
      description:
        'Hoa & Associates Law Firm LLC - Managing Partner Vo Van Hoa. Specialized in Civil Litigation, Land & Real Estate Disputes, Inheritance, Civil Contracts, and Matrimonial Property in Ho Chi Minh City & Dak Lak.',
    },
  },
  lawyer: {
    vi: {
      title: 'Luật sư Điều hành Võ Văn Hoà | Công ty Luật TNHH Hoà và Cộng sự',
      description:
        'Hồ sơ chuyên môn Luật sư Võ Văn Hoà — Luật sư Sáng lập & Điều hành Công ty Luật TNHH Hoà và Cộng sự, Đoàn Luật sư TP. Hồ Chí Minh.',
    },
    en: {
      title: 'Managing Partner Vo Van Hoa | Hoa & Associates Law Firm LLC',
      description:
        'Professional profile of Attorney Vo Van Hoa, Founder and Managing Partner of Hoa & Associates Law Firm LLC, Ho Chi Minh City Bar Association.',
    },
  },
  feeSchedule: {
    vi: {
      title: 'Bảng giá dịch vụ luật sư (20 hạng mục) | Công ty Luật TNHH Hoà và Cộng sự',
      description:
        'Biểu phí dịch vụ pháp lý minh bạch gồm 20 hạng mục tư vấn, soạn thảo, đại diện ngoài tố tụng và tranh tụng dân sự tại Tòa án các cấp.',
    },
    en: {
      title: 'Legal Service Fee Schedule (20 Services) | Hoa & Associates Law Firm LLC',
      description:
        'Transparent legal service fee schedule covering 20 advisory, drafting, pre-litigation representation, and courtroom civil litigation items.',
    },
  },
  contact: {
    vi: {
      title: 'Đặt lịch tư vấn với Luật sư | Công ty Luật TNHH Hoà và Cộng sự',
      description:
        'Gửi yêu cầu đặt lịch tư vấn pháp lý sơ bộ hoặc liên hệ Hotline 24/7 (098.888.6447) tại TP. Hồ Chí Minh và Đắk Lắk.',
    },
    en: {
      title: 'Schedule a Legal Consultation | Hoa & Associates Law Firm LLC',
      description:
        'Submit a preliminary legal consultation request or call our 24/7 Hotline (+84 98.888.6447) in Ho Chi Minh City and Dak Lak.',
    },
  },
  knowledge: {
    vi: {
      title: 'Cập Nhật Pháp Luật & Phân Tích Chuyên Sâu | Công ty Luật TNHH Hoà và Cộng sự',
      description:
        'Tổng hợp bài phân tích pháp lý chuyên sâu về Đất đai, Hợp đồng, Thừa kế, Hôn nhân và Bồi thường thiệt hại ngoài hợp đồng từ Luật sư Võ Văn Hoà.',
    },
    en: {
      title: 'Legal Updates & Practice Insights | Hoa & Associates Law Firm LLC',
      description:
        'In-depth legal analysis on Real Estate, Contracts, Inheritance, Matrimonial Property, and Civil Litigation from Attorney Vo Van Hoa.',
    },
  },
  privacy: {
    vi: {
      title: 'Chính sách Bảo mật Dữ liệu Cá nhân (HP-PDPL-03/2026) | Hoà và Cộng sự',
      description:
        'Chính sách bảo vệ dữ liệu cá nhân theo Luật 91/2025/QH15, Nghị định 356/2025/NĐ-CP và Điều 25 Luật Luật sư.',
    },
    en: {
      title: 'Personal Data Privacy Policy (HP-PDPL-03/2026) | Hoa & Associates Law Firm LLC',
      description:
        'Personal data protection policy pursuant to Vietnam Law No. 91/2025/QH15, Decree No. 356/2025/ND-CP, and Article 25 of the Law on Lawyers.',
    },
  },
  terms: {
    vi: {
      title: 'Điều khoản Sử dụng & Miễn trừ Trách nhiệm | Công ty Luật TNHH Hoà và Cộng sự',
      description:
        'Điều khoản sử dụng website, nguyên tắc chưa xác lập quan hệ Luật sư – Thân chủ và miễn trừ trách nhiệm nghề nghiệp.',
    },
    en: {
      title: 'Terms of Use & Legal Disclaimer | Hoa & Associates Law Firm LLC',
      description:
        'Website terms of use, non-establishment of attorney-client relationship prior to formal engagement, and professional disclaimers.',
    },
  },
  admin: {
    vi: {
      title: 'Cổng Quản Trị Nội Bộ | Công ty Luật TNHH Hoà và Cộng sự',
      description: 'Cổng quản trị tiếp nhận yêu cầu tư vấn dành riêng cho Luật sư Điều hành.',
    },
    en: {
      title: 'Internal Admin Portal | Hoa & Associates Law Firm LLC',
      description: 'Restricted case intake portal for Managing Counsel.',
    },
  },
};

function MainContent() {
  const [currentRoute, setCurrentRoute] = useState(window.location.hash);
  const { lang } = useLanguage();

  useEffect(() => {
    purgeLegacySensitiveStorage();
    const handleHashChange = () => {
      setCurrentRoute(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const isFeeScheduleRoute = /^#(?:(?:\/)?(?:bang-gia|phi-dich-vu|fee-schedule))(?:\/)?$/.test(currentRoute);
  const isAdminRoute = /^#(?:(?:\/)?(?:quan-tri|admin))(?:\/)?$/.test(currentRoute);
  const isLawyerRoute = /^#(?:(?:\/)?(?:luat-su|gioi-thieu|ve-chung-toi))(?:\/)?$/.test(currentRoute);
  const isContactRoute = /^#(?:(?:\/)?(?:lien-he|contact))(?:\/)?$/.test(currentRoute);
  const isPrivacyRoute = /^#(?:(?:\/)?(?:chinh-sach-bao-mat|privacy-policy))(?:\/)?$/.test(currentRoute);
  const isTermsRoute = /^#(?:(?:\/)?(?:dieu-khoan-su-dung|terms-of-use|legal-disclaimer))(?:\/)?$/.test(currentRoute);
  const knowledgeMatch = currentRoute.match(/^#(?:\/)?(?:cap-nhat-phap-luat|legal-updates|kien-thuc-phap-luat|kien-thuc|legal-knowledge)(?:\/([\w-]+))?(?:\/)?$/);
  const isKnowledgeRoute = Boolean(knowledgeMatch);
  const knowledgeArticleSlug = knowledgeMatch?.[1] || '';

  useEffect(() => {
    const locale = lang === 'en' ? 'en' : 'vi';
    document.documentElement.lang = locale;

    // Article detail route sets its own dynamic title & description in LegalKnowledgePage
    if (knowledgeArticleSlug) return;

    let routeKey = 'home';
    if (isFeeScheduleRoute) routeKey = 'feeSchedule';
    else if (isAdminRoute) routeKey = 'admin';
    else if (isLawyerRoute) routeKey = 'lawyer';
    else if (isContactRoute) routeKey = 'contact';
    else if (isPrivacyRoute) routeKey = 'privacy';
    else if (isTermsRoute) routeKey = 'terms';
    else if (isKnowledgeRoute) routeKey = 'knowledge';

    const meta = ROUTE_META[routeKey]?.[locale] || ROUTE_META.home[locale];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }
  }, [
    lang,
    isFeeScheduleRoute,
    isAdminRoute,
    isLawyerRoute,
    isContactRoute,
    isPrivacyRoute,
    isTermsRoute,
    isKnowledgeRoute,
    knowledgeArticleSlug,
  ]);

  if (isFeeScheduleRoute) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white" />}>
        <FeeSchedulePage
          onBack={() => {
            window.location.hash = '';
          }}
        />
      </React.Suspense>
    );
  }

  if (isAdminRoute) {
    return (
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
            Đang tải cổng quản trị...
          </div>
        }
      >
        <AdminPage
          onBack={() => {
            window.location.hash = '';
          }}
        />
      </React.Suspense>
    );
  }

  if (isLawyerRoute) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white" />}>
        <LawyerBioPage
          onBack={() => {
            window.location.hash = '';
          }}
        />
      </React.Suspense>
    );
  }

  if (isContactRoute) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white" />}>
        <ContactPage
          onBack={() => {
            window.location.hash = '';
          }}
        />
      </React.Suspense>
    );
  }

  if (isPrivacyRoute) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white" />}>
        <LegalPolicyPage
          mode="privacy"
          onBack={() => {
            window.location.hash = '';
          }}
        />
      </React.Suspense>
    );
  }

  if (isTermsRoute) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white" />}>
        <LegalPolicyPage
          mode="terms"
          onBack={() => {
            window.location.hash = '';
          }}
        />
      </React.Suspense>
    );
  }

  if (knowledgeMatch) {
    const activeArticleId = knowledgeMatch[1] || null;
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white" />}>
        <LegalKnowledgePage
          articleId={activeArticleId}
          onBack={() => {
            window.location.hash = '';
          }}
        />
      </React.Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-slate-200 selection:text-slate-900 overflow-x-hidden">
      <Navbar />

      <main id="main-content" className="flex-grow">
        <Hero />
        <Services />
        <LegalCalculator />
        <FaqSection />
        <LocationSection />
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainContent />
    </LanguageProvider>
  );
}
