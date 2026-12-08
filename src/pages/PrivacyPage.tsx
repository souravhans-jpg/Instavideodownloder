import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';

export function PrivacyPage() {
  return (
    <>
      <SEOHead
        title="Privacy Policy – KlipKeep Instagram Media Downloader"
        description="Read how KlipKeep handles Instagram URL validation, ephemeral processing, zero account login requirements, and user privacy safeguards."
        canonicalPath="/privacy"
      />

      <div className="bg-white py-14 sm:py-20">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 space-y-10">
          <header className="space-y-3 pb-8 border-b border-slate-200">
            <p className="text-xs font-mono text-slate-500">
              Last updated · December 2026
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Privacy Policy
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              KlipKeep is engineered to minimize data collection. You can inspect
              and download public or authorized Instagram media without creating
              an account or sharing Instagram login credentials.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              1. Information We Do Not Collect
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              KlipKeep never asks for, collects, or stores your Instagram
              username, password, session cookies, or private account tokens. We
              do not maintain a searchable database of submitted URLs or archive
              downloaded media files on your behalf.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              2. Transient Request &amp; Rate-Limit Processing
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              When you submit a URL to <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">/api/download</code>, our
              server validates that the link matches an official Instagram domain
              and applies a short-lived in-memory sliding-window rate limit using
              your network IP address to prevent service abuse. Rate-limit
              counters expire automatically after 60 seconds and are never written
              to permanent disk storage.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              3. Temporary Server Files
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              Where server-side media handling uses temporary storage, files are
              written with randomized identifiers inside an isolated directory
              and deleted immediately upon completion—with an automated
              background cleanup sweep purging any stale temporary artifacts.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              4. Clipboard Access
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              The Paste button reads your browser clipboard only at the exact
              moment you click it, subject to your browser’s permission model.
              Clipboard contents stay in your browser input field until you
              explicitly click Download.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950">
              5. Contact Messages &amp; Questions
            </h2>
            <p className="text-sm sm:text-base leading-7 text-slate-600">
              If you submit an inquiry via our{' '}
              <Link to="/contact" className="text-rose-700 font-medium underline underline-offset-4">
                Contact page
              </Link>
              , we use your name and email address solely to respond to your
              support or copyright request.
            </p>
          </section>
        </article>
      </div>
    </>
  );
}
