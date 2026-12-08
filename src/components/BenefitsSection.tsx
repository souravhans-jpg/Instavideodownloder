import { useLanguage } from '../context/LanguageContext';
import { PLATFORM_BENEFITS } from '../data/pagesConfig';

export function BenefitsSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="benefits-heading"
      className="py-16 sm:py-20 bg-[#F8F9FB] border-b border-slate-200/70"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12 space-y-3">
          <h2
            id="benefits-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950"
          >
            {t.sections.benefitsTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.sections.benefitsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PLATFORM_BENEFITS.map((benefit) => (
            <div
              key={benefit.index}
              className="p-7 bg-white border border-slate-200/90 rounded-2xl flex flex-col justify-between gap-6"
            >
              <div className="space-y-2.5">
                <h3 className="text-lg font-semibold text-slate-950">
                  <span className="font-mono text-sm text-rose-600 mr-2 tabular-nums">
                    {benefit.index}.
                  </span>
                  {benefit.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {benefit.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 text-xs font-mono text-slate-500 tabular-nums">
                {benefit.metric}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
