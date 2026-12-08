import { useEffect } from 'react';
import type { FAQItem } from '../data/pagesConfig';

interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath: string;
  faqs?: FAQItem[];
  includeHowTo?: boolean;
}

function upsertMeta(attrName: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SEOHead({
  title,
  description,
  canonicalPath,
  faqs,
  includeHowTo = false,
}: SEOHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${canonicalPath === '/' ? '/' : canonicalPath}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', 'KlipKeep');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertCanonical(canonicalUrl);

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebApplication',
        name: 'KlipKeep',
        url: canonicalUrl,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'All',
        description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ];

    if (faqs && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    if (includeHowTo) {
      graph.push({
        '@type': 'HowTo',
        name: title,
        step: [
          {
            '@type': 'HowToStep',
            name: 'Copy the public Instagram link',
            text: 'Open the public Instagram post, Reel, Story, or Profile and choose Copy Link.',
          },
          {
            '@type': 'HowToStep',
            name: 'Paste the URL into KlipKeep',
            text: 'Click Paste or press Ctrl+V / Cmd+V in the downloader input field.',
          },
          {
            '@type': 'HowToStep',
            name: 'Preview and save in original quality',
            text: 'Inspect the returned media preview and download in your chosen format.',
          },
        ],
      });
    }

    const scriptId = 'klipkeep-structured-data';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [title, description, canonicalPath, faqs, includeHowTo]);

  return null;
}
