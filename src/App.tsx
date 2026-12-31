import React, { useCallback, useEffect, useState } from 'react';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { DesignersPage } from './pages/DesignersPage';
import { EventsPage } from './pages/EventsPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { InitiativesPage } from './pages/InitiativesPage';
import { LegalPage } from './pages/LegalPage';
import { MembershipPage } from './pages/MembershipPage';
import { NewsPage } from './pages/NewsPage';
import type { BootstrapPayload } from './types';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname),
  );
  const [siteData, setSiteData] = useState<BootstrapPayload | null>(null);
  const [loadError, setLoadError] = useState('');

  const fetchSiteData = useCallback(async () => {
    try {
      setLoadError('');
      const resp = await fetch('/api/site-data');
      if (!resp.ok) {
        throw new Error('Failed to load site data');
      }
      const data = (await resp.json()) as BootstrapPayload;
      setSiteData(data);
    } catch {
      setLoadError('Unable to load council content right now. Please refresh shortly.');
    }
  }, []);

  useEffect(() => {
    void fetchSiteData();
  }, [fetchSiteData]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    const next = normalizePath(path);
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setCurrentPath(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Route matching
  const designerMatch = currentPath.match(/^\/designers\/([^/]+)$/);
  const newsMatch = currentPath.match(/^\/news\/([^/]+)$/);

  let pageContent: React.ReactNode;

  if (loadError && !siteData && currentPath !== '/admin' && currentPath !== '/privacy' && currentPath !== '/terms') {
    pageContent = (
      <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-4">
        <h1 className="font-editorial text-3xl">Content Unavailable</h1>
        <p className="text-sm text-[#525252]">{loadError}</p>
        <button
          type="button"
          onClick={() => void fetchSiteData()}
          className="bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  } else if (!siteData && currentPath !== '/admin' && currentPath !== '/privacy' && currentPath !== '/terms' && currentPath !== '/contact' && currentPath !== '/about' && currentPath !== '/initiatives') {
    pageContent = (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-28 text-center">
        <p className="font-editorial text-2xl text-[#525252]">Loading FFCI edition...</p>
      </div>
    );
  } else if (currentPath === '/about') {
    pageContent = <AboutPage onNavigate={navigate} />;
  } else if (currentPath === '/events') {
    pageContent = <EventsPage events={siteData?.events ?? []} onRefresh={fetchSiteData} />;
  } else if (designerMatch) {
    pageContent = (
      <DesignersPage
        members={siteData?.members ?? []}
        selectedSlug={decodeURIComponent(designerMatch[1])}
        onNavigate={navigate}
      />
    );
  } else if (currentPath === '/designers') {
    pageContent = <DesignersPage members={siteData?.members ?? []} onNavigate={navigate} />;
  } else if (currentPath === '/membership') {
    pageContent = <MembershipPage razorpayConfigured={Boolean(siteData?.razorpayConfigured)} />;
  } else if (currentPath === '/initiatives') {
    pageContent = <InitiativesPage onNavigate={navigate} />;
  } else if (currentPath === '/gallery') {
    pageContent = <GalleryPage gallery={siteData?.gallery ?? []} />;
  } else if (newsMatch) {
    pageContent = (
      <NewsPage
        news={siteData?.news ?? []}
        selectedSlug={decodeURIComponent(newsMatch[1])}
        onNavigate={navigate}
      />
    );
  } else if (currentPath === '/news') {
    pageContent = <NewsPage news={siteData?.news ?? []} onNavigate={navigate} />;
  } else if (currentPath === '/contact') {
    pageContent = <ContactPage />;
  } else if (currentPath === '/privacy') {
    pageContent = <LegalPage mode="privacy" />;
  } else if (currentPath === '/terms') {
    pageContent = <LegalPage mode="terms" />;
  } else if (currentPath === '/admin') {
    pageContent = <AdminPage onSiteDataChanged={fetchSiteData} />;
  } else {
    pageContent = (
      <HomePage
        banners={siteData?.banners ?? []}
        events={siteData?.events ?? []}
        members={siteData?.members ?? []}
        news={siteData?.news ?? []}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A0A0A]">
      <SiteHeader currentPath={currentPath} onNavigate={navigate} />
      <main className="flex-1">{pageContent}</main>
      <SiteFooter onNavigate={navigate} />
    </div>
  );
}
