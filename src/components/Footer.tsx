import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-50 border-t border-slate-200/80 text-slate-600">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-slate-900 font-bold text-lg tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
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
            <p className="text-sm leading-relaxed text-slate-600 max-w-xs">
              {t.footer.tagline}
            </p>
          </div>

          {/* Primary Downloaders */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.footer.toolsHeading}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/instagram-video-downloader" className="hover:text-slate-950 transition-colors">
                  Instagram Video Downloader
                </Link>
              </li>
              <li>
                <Link to="/instagram-reels-downloader" className="hover:text-slate-950 transition-colors">
                  Instagram Reels Downloader
                </Link>
              </li>
              <li>
                <Link to="/instagram-photo-downloader" className="hover:text-slate-950 transition-colors">
                  Instagram Photo Downloader
                </Link>
              </li>
              <li>
                <Link to="/instagram-story-downloader" className="hover:text-slate-950 transition-colors">
                  Instagram Story Downloader
                </Link>
              </li>
              <li>
                <Link to="/instagram-carousel-downloader" className="hover:text-slate-950 transition-colors">
                  Instagram Carousel Downloader
                </Link>
              </li>
            </ul>
          </div>

          {/* Additional Tools */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.footer.moreToolsHeading}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/instagram-profile-downloader" className="hover:text-slate-950 transition-colors">
                  Profile Picture Downloader
                </Link>
              </li>
              <li>
                <Link to="/instagram-story-viewer" className="hover:text-slate-950 transition-colors">
                  Instagram Story Viewer
                </Link>
              </li>
              <li>
                <Link to="/instagram-igtv-downloader" className="hover:text-slate-950 transition-colors">
                  Instagram IGTV Downloader
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="hover:text-slate-950 transition-colors"
                >
                  XML Sitemap
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Support */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.footer.legalHeading}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/privacy" className="hover:text-slate-950 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-slate-950 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-slate-950 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="mt-12 pt-8 border-t border-slate-200/80 space-y-3">
          <p className="text-xs leading-relaxed text-slate-500 max-w-4xl">
            {t.footer.disclaimer}
          </p>
          <p className="text-xs text-slate-500">
            © {year} KlipKeep. {t.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
