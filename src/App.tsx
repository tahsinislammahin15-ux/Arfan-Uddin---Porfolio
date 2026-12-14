import { useState, Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteDataProvider } from './context/SiteDataContext';
import { Layout } from './components/layout/Layout';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { isSetupNeeded } from './lib/config';
import { SetupNeededScreen } from './components/SetupNeededScreen';

// Code-split secondary pages and heavy Admin CMS to optimize initial bundle size
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })));
const PortfolioDetailPage = lazy(() =>
  import('./pages/PortfolioDetailPage').then((m) => ({ default: m.PortfolioDetailPage }))
);
const CertificatesPage = lazy(() =>
  import('./pages/CertificatesPage').then((m) => ({ default: m.CertificatesPage }))
);
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

function PageLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] items-center justify-center py-20 text-center"
    >
      <div className="flex items-center gap-3 rounded-xl border border-surface-border bg-surface-card px-6 py-3.5 shadow-sm">
        <div
          className="h-5 w-5 animate-spin rounded-full border-2 border-gold-500 border-t-transparent"
          aria-hidden="true"
        />
        <span className="text-xs font-semibold text-navy-900">Loading page...</span>
      </div>
    </div>
  );
}

export default function App() {
  const [bypassSetup, setBypassSetup] = useState(() => {
    try {
      return sessionStorage.getItem('arfan_bypass_setup') === 'true';
    } catch {
      return false;
    }
  });

  const handleContinueDemo = () => {
    try {
      sessionStorage.setItem('arfan_bypass_setup', 'true');
    } catch {
      // Ignore
    }
    setBypassSetup(true);
  };

  if (isSetupNeeded() && !bypassSetup) {
    return <SetupNeededScreen onContinueDemo={handleContinueDemo} />;
  }

  return (
    <SiteDataProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            {/* Dedicated Full-Screen Admin CMS Portal (Code-Split) */}
            <Route path="/admin" element={<AdminPage />} />

            {/* Public Customer-Facing Portfolio Layout */}
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/portfolio/:slug" element={<PortfolioDetailPage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SiteDataProvider>
  );
}
