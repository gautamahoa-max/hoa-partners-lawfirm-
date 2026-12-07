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
import { purgeLegacySensitiveStorage, safeScrollToAnchor } from './utils/security';
import {
  ROUTE_META,
  normalizePathname,
  resolveRoute,
  parseLegacyHashPath,
  navigate,
  setDocumentMeta,
} from './utils/router';

const LawyerBioPage = React.lazy(() => import('./components/LawyerBioPage'));
const ContactPage = React.lazy(() => import('./components/ContactPage'));
const LegalKnowledgePage = React.lazy(() => import('./components/LegalKnowledgePage'));
const FeeSchedulePage = React.lazy(() => import('./components/FeeSchedulePage'));
const PracticeAreaPage = React.lazy(() => import('./components/PracticeAreaPage'));
const LegalFormsPage = React.lazy(() => import('./components/LegalFormsPage'));
const LegalPolicyPage = React.lazy(() => import('./components/LegalPolicyPage'));
const AdminPage = React.lazy(() => import('./components/AdminPage'));

function getInitialPathname() {
  if (typeof window === 'undefined') return '/';
  const legacyPath = parseLegacyHashPath(window.location.hash);
  if (legacyPath) {
    window.history.replaceState(null, '', legacyPath);
    return legacyPath;
  }
  return normalizePathname(window.location.pathname);
}

function MainContent() {
  const [pathname, setPathname] = useState(getInitialPathname);
  const { lang } = useLanguage();

  useEffect(() => {
    purgeLegacySensitiveStorage();

    const syncLocation = () => {
      const legacyPath = parseLegacyHashPath(window.location.hash);
      if (legacyPath) {
        window.history.replaceState(null, '', legacyPath);
        setPathname(legacyPath);
        return;
      }
      setPathname(normalizePathname(window.location.pathname));
    };

    if (
      normalizePathname(window.location.pathname) === '/' &&
      window.location.hash &&
      !window.location.hash.startsWith('#/')
    ) {
      setTimeout(() => safeScrollToAnchor(window.location.hash), 80);
    }

    window.addEventListener('popstate', syncLocation);
    window.addEventListener('hashchange', syncLocation);
    return () => {
      window.removeEventListener('popstate', syncLocation);
      window.removeEventListener('hashchange', syncLocation);
    };
  }, []);

  const route = resolveRoute(pathname);
  const { key: routeKey, canonicalPath, articleId, practiceSlug, formNiche } = route;

  useEffect(() => {
    const locale = lang === 'en' ? 'en' : 'vi';
    document.documentElement.lang = locale;

    // Article & practice area detail pages set their own dynamic title, description & canonical
    if ((routeKey === 'knowledge' && articleId) || (routeKey === 'practiceArea' && practiceSlug)) {
      return;
    }

    const meta = ROUTE_META[routeKey]?.[locale] || ROUTE_META.home[locale];
    setDocumentMeta({
      title: meta.title,
      description: meta.description,
      canonicalPath,
      noindex: routeKey === 'admin',
    });
  }, [lang, routeKey, canonicalPath, articleId, practiceSlug]);

  if (routeKey === 'feeSchedule') {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#0B1324]" />}>
        <FeeSchedulePage onBack={() => navigate('/')} />
      </React.Suspense>
    );
  }

  if (routeKey === 'forms') {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#0B1324]" />}>
        <LegalFormsPage initialNiche={formNiche} onBack={() => navigate('/')} />
      </React.Suspense>
    );
  }

  if (routeKey === 'admin') {
    return (
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-slate-50 dark:bg-[#0B1324] flex items-center justify-center text-sm text-slate-500 dark:text-slate-300">
            Đang tải cổng quản trị...
          </div>
        }
      >
        <AdminPage onBack={() => navigate('/')} />
      </React.Suspense>
    );
  }

  if (routeKey === 'lawyer') {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#0B1324]" />}>
        <LawyerBioPage onBack={() => navigate('/')} />
      </React.Suspense>
    );
  }

  if (routeKey === 'contact') {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#0B1324]" />}>
        <ContactPage onBack={() => navigate('/')} />
      </React.Suspense>
    );
  }

  if (routeKey === 'privacy') {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#0B1324]" />}>
        <LegalPolicyPage mode="privacy" onBack={() => navigate('/')} />
      </React.Suspense>
    );
  }

  if (routeKey === 'terms') {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#0B1324]" />}>
        <LegalPolicyPage mode="terms" onBack={() => navigate('/')} />
      </React.Suspense>
    );
  }

  if (routeKey === 'practiceArea' && practiceSlug) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#0B1324]" />}>
        <PracticeAreaPage
          slug={practiceSlug}
          onBack={() => navigate('/#linh-vuc')}
        />
      </React.Suspense>
    );
  }

  if (routeKey === 'knowledge') {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-white dark:bg-[#0B1324]" />}>
        <LegalKnowledgePage
          articleId={articleId}
          onBack={() => navigate('/')}
        />
      </React.Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0B1324] text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-slate-200 selection:text-slate-900 dark:selection:bg-sky-900/60 dark:selection:text-sky-100 overflow-x-hidden">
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
