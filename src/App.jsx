import React, { Suspense, lazy } from 'react';
import { RouterProvider, useRouter } from './context/RouterContext';
import { ReclaimoProvider } from './context/ReclaimoContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AuthErrorModal, GlobalToast, WhatsAppWidget } from './components/Widgets';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const FoundersPage = lazy(() => import('./pages/FoundersPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'));
const PartnersPage = lazy(() => import('./pages/PartnersPage'));
const AggregatorsPage = lazy(() => import('./pages/AggregatorsPage'));
const CareersPage = lazy(() => import('./pages/CareersPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PickupRequestPage = lazy(() => import('./pages/PickupRequestPage'));
const VerifyCertificatePage = lazy(() => import('./pages/VerifyCertificatePage'));
const KitchenDashboardPage = lazy(() => import('./pages/KitchenDashboardPage'));
const AdminPanelPage = lazy(() => import('./pages/AdminPanelPage'));

function PageLoader() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center bg-[#07110D]">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#234C38] border-t-[#FDCB04]" />
        <p className="mt-3 font-display text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
          Loading Reclaimo Sustainable Energy...
        </p>
      </div>
    </div>
  );
}

function AppShell() {
  const { currentPath } = useRouter();

  const renderPage = () => {
    switch (currentPath) {
      case '/':
        return <HomePage />;
      case '/about':
        return <AboutPage />;
      case '/founders':
        return <FoundersPage />;
      case '/services':
        return <ServicesPage />;
      case '/how-it-works':
        return <HowItWorksPage />;
      case '/certificates':
        return <CertificatesPage />;
      case '/partners':
        return <PartnersPage />;
      case '/aggregators':
        return <AggregatorsPage />;
      case '/careers':
        return <CareersPage />;
      case '/gallery':
        return <GalleryPage />;
      case '/blog':
        return <BlogPage />;
      case '/contact':
        return <ContactPage />;
      case '/pickup':
        return <PickupRequestPage />;
      case '/verify':
        return <VerifyCertificatePage />;
      case '/dashboard':
        return <KitchenDashboardPage />;
      case '/admin':
        return <AdminPanelPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#07110D] text-[#F3F7F4]">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>{renderPage()}</Suspense>
      </main>
      <Footer />
      <WhatsAppWidget />
      <GlobalToast />
      <AuthErrorModal />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <ReclaimoProvider>
        <AppShell />
      </ReclaimoProvider>
    </RouterProvider>
  );
}
