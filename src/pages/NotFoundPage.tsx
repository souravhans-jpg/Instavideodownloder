import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';

export function NotFoundPage() {
  return (
    <>
      <SEOHead
        title="Page Not Found – KlipKeep"
        description="The requested page could not be found. Return to the KlipKeep Instagram media downloader."
        canonicalPath="/404"
      />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center space-y-6">
        <p className="text-sm font-mono text-rose-600 font-semibold">404</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Page not found
        </h1>
        <p className="text-base text-slate-600">
          The tool or guide page you requested does not exist. Choose one of our
          Instagram downloaders or return to the homepage.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to KlipKeep Home</span>
          </Link>
        </div>
      </div>
    </>
  );
}
