import { BenefitsSection } from '../components/BenefitsSection';
import { FAQAccordion } from '../components/FAQAccordion';
import { FeatureCard } from '../components/FeatureCard';
import { HeroDownloader } from '../components/HeroDownloader';
import { HowItWorks } from '../components/HowItWorks';
import { SEOContent } from '../components/SEOContent';
import { SEOHead } from '../components/SEOHead';
import { useLanguage } from '../context/LanguageContext';
import {
  FEATURE_TOOL_CARDS,
  type DownloaderPageConfig,
} from '../data/pagesConfig';

interface DownloaderPageProps {
  page: DownloaderPageConfig;
}

export function DownloaderPage({ page }: DownloaderPageProps) {
  const { t } = useLanguage();

  return (
    <>
      <SEOHead
        title={page.seoTitle}
        description={page.metaDescription}
        canonicalPath={page.slug}
        faqs={page.faqs}
        includeHowTo={true}
      />

      {/* Centerpiece Hero & Live Downloader Workflow */}
      <HeroDownloader page={page} />

      {/* Supported Media Feature Cards Grid */}
      <section
        aria-labelledby="features-heading"
        className="py-16 sm:py-20 bg-[#F8F9FB] border-b border-slate-200/70"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12 space-y-3">
            <h2
              id="features-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950"
            >
              {t.sections.featuresTitle}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {t.sections.featuresSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_TOOL_CARDS.map((feature) => (
              <FeatureCard key={feature.slug} feature={feature} />
            ))}
          </div>
        </div>
      </section>

      {/* Three Illustrated Steps */}
      <HowItWorks />

      {/* Platform Benefits */}
      <BenefitsSection />

      {/* Page-Specific FAQ Accordion */}
      <FAQAccordion items={page.faqs} />

      {/* Page-Specific SEO Editorial Content & Internal Tool Links */}
      <SEOContent blocks={page.seoBlocks} currentSlug={page.slug} />
    </>
  );
}
