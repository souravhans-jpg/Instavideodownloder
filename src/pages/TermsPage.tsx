import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';

export function TermsPage() {
  return (
    <>
      <SEOHead
        title="Terms of Service – KlipKeep Instagram Media Downloader"
        description="Review KlipKeep terms of use, authorized media requirements, intellectual property respect, and platform independence disclosures."
        canonicalPath="/terms"
      />

      <div className="bg-white py-14 sm:py-20">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 space-y-10">
          <header className="space-y-3 pb-8 border-b border-slate-200">
            <p className="text-xs font-mono text-slate-500">
              Effective · December 2026
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Terms of Service
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              By using KlipKeep, you agree to use this utility responsibly and
              solely for public or explicitly authorized Instagram media.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              1. Authorized Use &amp; Ownership
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              You may only use KlipKeep to archive, preview, or download media
              that you personally created, own the copyright to, or have
              explicit authorization from the rights holder to save. You are
              solely responsible for ensuring your downloads comply with
              applicable copyright laws and platform terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              2. No Circumvention of Access Controls
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              KlipKeep strictly forbids using this service to bypass private
              account restrictions, authentication barriers, Close Friends lists,
              or digital rights management (DRM) protections. Automated scraping,
              abuse of API rate limits, or attempts to submit non-Instagram or
              internal network URLs are prohibited.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              3. Independence &amp; Trademarks
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              KlipKeep is an independent web application and is not affiliated
              with, endorsed by, or sponsored by Instagram or Meta Platforms,
              Inc. All product names, logos, and trademarks belong to their
              respective owners.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              4. Rights Holder &amp; Takedown Requests
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              Because KlipKeep does not host or permanently store user media,
              all files originate from configured third-party or official
              providers. If you have a rights or compliance inquiry, please reach
              out directly via our{' '}
              <Link to="/contact" className="text-rose-700 font-medium underline underline-offset-4">
                Contact page
              </Link>
              .
            </p>
          </section>
        </article>
      </div>
    </>
  );
}
