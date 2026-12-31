import React from 'react';
import { Globe, Instagram, Linkedin, Mail, Youtube } from 'lucide-react';
import { NewsletterBar } from './NewsletterBar';
import { FFCI_LOGO_SRC } from './SiteHeader';
import { CurveMotif } from './CurveMotif';

interface SiteFooterProps {
  onNavigate: (path: string) => void;
}

const FOOTER_COUNCIL = [
  { label: 'About FFCI', href: '/about' },
  { label: 'Initiatives', href: '/initiatives' },
  { label: 'Events & Fashion Weeks', href: '/events' },
  { label: 'Gallery Archive', href: '/gallery' },
  { label: 'Journal & News', href: '/news' },
];

const FOOTER_MEMBERSHIP = [
  { label: 'Become a Member', href: '/membership' },
  { label: 'Designers Directory', href: '/designers' },
  { label: 'Contact Secretariat', href: '/contact' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Use', href: '/terms' },
];

export function SiteFooter({ onNavigate }: SiteFooterProps) {
  const handleLink = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <footer className="bg-[#0A0A0A] text-white relative overflow-hidden">
      <div className="border-b border-white/10">
        <CurveMotif variant="horizon" strokeColor="#B08D57" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center"
              aria-label="Future Fashion Council of India"
            >
              <img
                src={FFCI_LOGO_SRC}
                alt="Future Fashion Council of India"
                referrerPolicy="no-referrer"
                className="h-24 w-auto object-contain invert mix-blend-screen"
              />
            </a>
            <p className="text-sm text-neutral-300 leading-relaxed max-w-sm">
              Advancing Indian fashion through independent design, heritage craft stewardship,
              education, and sustainable industry dialogue.
            </p>
            <div className="flex items-center gap-4 pt-1">
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                aria-label="FFCI Instagram placeholder"
                className="w-9 h-9 border border-white/20 inline-flex items-center justify-center text-neutral-300 hover:border-[#B08D57] hover:text-[#D4B47C] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                aria-label="FFCI LinkedIn placeholder"
                className="w-9 h-9 border border-white/20 inline-flex items-center justify-center text-neutral-300 hover:border-[#B08D57] hover:text-[#D4B47C] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                aria-label="FFCI YouTube placeholder"
                className="w-9 h-9 border border-white/20 inline-flex items-center justify-center text-neutral-300 hover:border-[#B08D57] hover:text-[#D4B47C] transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                aria-label="Contact FFCI secretariat"
                className="w-9 h-9 border border-white/20 inline-flex items-center justify-center text-neutral-300 hover:border-[#B08D57] hover:text-[#D4B47C] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xs font-semibold tracking-[0.14em] text-[#D4B47C]">
              Council
            </h2>
            <ul className="space-y-3 text-sm text-neutral-300">
              {FOOTER_COUNCIL.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLink(e, item.href)}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xs font-semibold tracking-[0.14em] text-[#D4B47C]">
              Directory & Legal
            </h2>
            <ul className="space-y-3 text-sm text-neutral-300">
              {FOOTER_MEMBERSHIP.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLink(e, item.href)}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-2 text-sm text-neutral-300">
              <h2 className="text-xs font-semibold tracking-[0.14em] text-[#D4B47C] mb-3">
                Secretariat
              </h2>
              <p>[Office Address Line 01 Placeholder]</p>
              <p>[City, State, PIN Code — India]</p>
              <p className="pt-1 tabular-nums">
                [+91 XX XXXX XXXX] · [secretariat@ffci-placeholder.org]
              </p>
            </div>
            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium tracking-[0.1em] text-neutral-300">
                Quarterly Dispatch
              </p>
              <NewsletterBar variant="dark" idPrefix="footer-news" />
            </div>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-400">
          <p>
            © {new Date().getFullYear()} Future Fashion Council of India (FFCI). Placeholder edition
            for council review.
          </p>
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              India
            </span>
            <a
              href="/admin"
              onClick={(e) => handleLink(e, '/admin')}
              className="hover:text-white transition-colors"
            >
              Admin Portal
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
