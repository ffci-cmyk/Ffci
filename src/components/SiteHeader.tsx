import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

export const FFCI_LOGO_SRC =
  '/assets/aistudio/file_0000000030309211937121340a003057_2dd8f4ee.png';

const DESKTOP_NAV = [
  { label: 'About', href: '/about' },
  { label: 'Events', href: '/events' },
  { label: 'Designers', href: '/designers' },
  { label: 'Initiatives', href: '/initiatives' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Journal', href: '/news' },
];

const MOBILE_NAV = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Events', href: '/events' },
  { label: 'Designers', href: '/designers' },
  { label: 'Initiatives', href: '/initiatives' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Journal', href: '/news' },
  { label: 'Contact', href: '/contact' },
  { label: 'Admin Panel', href: '/admin' },
];

interface SiteHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function SiteHeader({ currentPath, onNavigate }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentPath]);

  const handleLink = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-[#E4E3DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 md:h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Uploaded FFCI logo */}
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B08D57]"
          aria-label="Future Fashion Council of India home"
        >
          <img
            src={FFCI_LOGO_SRC}
            alt="Future Fashion Council of India"
            referrerPolicy="no-referrer"
            className="h-12 md:h-14 w-auto object-contain mix-blend-multiply"
          />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {DESKTOP_NAV.map((item) => {
            const active =
              currentPath === item.href ||
              (item.href !== '/' && currentPath.startsWith(`${item.href}/`));
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                data-active={active ? 'true' : 'false'}
                className={`editorial-curve-underline text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'text-[#0A0A0A]' : 'text-[#525252] hover:text-[#0A0A0A]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + mobile hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/membership"
            onClick={(e) => handleLink(e, '/membership')}
            className="hidden sm:inline-flex items-center justify-center bg-[#0A0A0A] text-white text-xs font-medium px-5 py-2.5 whitespace-nowrap shrink-0 hover:bg-[#8F6F3D] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B08D57]"
          >
            Become a Member
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#0A0A0A] hover:text-[#8F6F3D] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#E4E3DF] bg-white max-h-[calc(100vh-64px)] overflow-y-auto"
        >
          <div className="px-4 py-5 flex flex-col divide-y divide-[#F0EFEA]">
            {MOBILE_NAV.map((item) => {
              const active =
                currentPath === item.href ||
                (item.href !== '/' && currentPath.startsWith(`${item.href}/`));
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href)}
                  className={`py-3.5 text-base font-editorial transition-colors flex items-center justify-between ${
                    active ? 'text-[#8F6F3D]' : 'text-[#0A0A0A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="text-xs font-sans text-[#8F6F3D]">Current</span>
                  )}
                </a>
              );
            })}
            <div className="pt-5">
              <a
                href="/membership"
                onClick={(e) => handleLink(e, '/membership')}
                className="w-full inline-flex items-center justify-center bg-[#0A0A0A] text-white text-sm font-medium py-3.5 px-6 hover:bg-[#8F6F3D] transition-colors"
              >
                Become a Member
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
