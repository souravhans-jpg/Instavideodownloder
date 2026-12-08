import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { FAQItem } from '../data/pagesConfig';

interface FAQAccordionProps {
  items: FAQItem[];
  heading?: string;
}

export function FAQAccordion({ items, heading }: FAQAccordionProps) {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="faq-heading"
      className="py-16 sm:py-20 bg-white border-b border-slate-200/70"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10 space-y-3">
          <h2
            id="faq-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950"
          >
            {heading || t.sections.faqTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.sections.faqSubtitle}
          </p>
        </div>

        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-button-${idx}`;

            return (
              <div key={item.question}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-semibold text-slate-900 hover:text-rose-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-rose-600' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-5 pr-8 text-sm sm:text-base leading-relaxed text-slate-600"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
