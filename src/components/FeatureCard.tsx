import {
  ArrowRight,
  CirclePlay,
  Clapperboard,
  Film,
  Image as ImageIcon,
  Layers,
  UserCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { FeatureToolCardData } from '../data/pagesConfig';

interface FeatureCardProps {
  feature: FeatureToolCardData;
}

const ICON_MAP = {
  reel: Clapperboard,
  video: Film,
  photo: ImageIcon,
  story: CirclePlay,
  carousel: Layers,
  profile: UserCircle2,
};

export function FeatureCard({ feature }: FeatureCardProps) {
  const Icon = ICON_MAP[feature.iconKey];

  return (
    <Link
      to={feature.slug}
      className="group p-6 bg-white border border-slate-200/90 rounded-2xl flex flex-col justify-between gap-5 transition-colors hover:border-slate-300 hover:bg-slate-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
    >
      <div className="space-y-4">
        <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 group-hover:bg-rose-50 group-hover:text-rose-600 flex items-center justify-center transition-colors">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h3 className="text-base font-semibold text-slate-950 group-hover:text-rose-700 transition-colors">
            {feature.title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            {feature.description}
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
        <span className="text-slate-500 font-medium">{feature.formatNote}</span>
        <ArrowRight
          className="w-4 h-4 text-slate-400 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all shrink-0"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
