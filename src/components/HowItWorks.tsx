import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { HOW_IT_WORKS_STEPS, type HowItWorksStep } from '../data/pagesConfig';

function StepIllustration({ step }: { step: HowItWorksStep }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="aspect-[4/3] bg-[#F8F9FB] border border-slate-200/80 rounded-2xl overflow-hidden">
      {!failed ? (
        <img
          src={step.imageSrc}
          alt={step.imageAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-slate-400 font-mono text-2xl font-semibold">
          {step.number}
        </div>
      )}
    </div>
  );
}

export function HowItWorks() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="py-16 sm:py-20 bg-white border-b border-slate-200/70"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12 space-y-3">
          <h2
            id="how-it-works-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950"
          >
            {t.sections.howItWorksTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.sections.howItWorksSubtitle}
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <li key={step.number} className="space-y-5">
              <StepIllustration step={step} />
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-slate-950">
                  <span className="font-mono text-rose-600 mr-2 tabular-nums">
                    {step.number}.
                  </span>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
