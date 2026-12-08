import { Link } from 'react-router-dom';
import { TOOL_SWITCHER_TABS, type SEOSectionBlock } from '../data/pagesConfig';

interface SEOContentProps {
  blocks: SEOSectionBlock[];
  currentSlug: string;
}

export function SEOContent({ blocks, currentSlug }: SEOContentProps) {
  const relatedTools = TOOL_SWITCHER_TABS.filter((tab) => tab.slug !== currentSlug);

  return (
    <section
      aria-label="Guide and supported formats"
      className="py-16 sm:py-20 bg-[#F8F9FB]"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="space-y-10">
          {blocks.map((block) => (
            <article key={block.heading} className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950">
                {block.heading}
              </h2>
              <div className="space-y-3.5 text-sm sm:text-base leading-7 text-slate-600">
                {block.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Cross-linking to sibling specialized SEO tool pages */}
        <div className="pt-8 border-t border-slate-200/90 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Explore dedicated Instagram tools
          </h3>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm">
            {relatedTools.map((tool) => (
              <Link
                key={tool.slug}
                to={tool.slug}
                className="text-slate-600 hover:text-rose-700 underline-offset-4 hover:underline transition-colors whitespace-nowrap"
              >
                {tool.label === 'All Media'
                  ? 'All-in-One Instagram Downloader'
                  : `Instagram ${tool.label} Downloader`}
              </Link>
            ))}
            {currentSlug !== '/instagram-story-viewer' && (
              <Link
                to="/instagram-story-viewer"
                className="text-slate-600 hover:text-rose-700 underline-offset-4 hover:underline transition-colors whitespace-nowrap"
              >
                Instagram Story Viewer
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
