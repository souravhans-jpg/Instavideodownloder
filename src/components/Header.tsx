import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

export function Header() {
  const { t } = useLanguage();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const primaryLinks = [
    { to: '/instagram-video-downloader', label: t.nav.video },
    { to: '/instagram-reels-downloader', label: t.nav.reels },
    { to: '/instagram-photo-downloader', label: t.nav.photo },
    { to: '/instagram-story-downloader', label: t.nav.stories },
    { to: '/instagram-carousel-downloader', label: t.nav.carousel },
  ];

  const allMobileToolLinks = [
    { to: '/', label: 'All-in-One Downloader' },
    { to: '/instagram-reels-downloader', label: 'Reels Downloader' },
    { to: '/instagram-video-downloader', label: 'Video Downloader' },
    { to: '/instagram-photo-downloader', label: 'Photo Downloader' },
    { to: '/instagram-story-downloader', label: 'Story Downloader' },
    { to: '/instagram-carousel-downloader', label: 'Carousel Downloader' },
    { to: '/instagram-profile-downloader', label: 'Profile Picture Downloader' },
    { to: '/instagram-story-viewer', label: 'Story Viewer' },
    { to: '/instagram-igtv-downloader', label: 'IGTV Downloader' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-slate-900 font-bold text-lg tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600 rounded-md"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="7" fill="#E11D48" />
            <path
              d="M14 7.5V16.5M14 16.5L10.25 12.75M14 16.5L17.75 12.75"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8.5 20H19.5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span>KlipKeep</span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {primaryLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  isActive
                    ? 'text-slate-950 border-rose-600 font-semibold'
                    : 'border-transparent hover:text-slate-950 hover:border-slate-300'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Language Selector + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <LanguageSelector align="right" />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="md:hidden border-t border-slate-200 bg-white shadow-lg"
        >
          <nav
            aria-label="Mobile navigation"
            className="max-w-6xl mx-auto px-4 py-4 space-y-4"
          >
            <div className="grid grid-cols-1 gap-1">
              {allMobileToolLinks.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-rose-50 text-rose-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center gap-5 px-3 text-sm text-slate-500">
              <Link to="/privacy" className="hover:text-slate-900">
                Privacy
              </Link>
              <Link to="/terms" className="hover:text-slate-900">
                Terms
              </Link>
              <Link to="/contact" className="hover:text-slate-900">
                Contact
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
