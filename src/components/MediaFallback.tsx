import { useState } from 'react';
import { Wrench, Sofa, Zap, Building2, PaintBucket, Package } from 'lucide-react';
import type { ProductVisualVariant } from '../types';

interface MediaFallbackProps {
  src?: string;
  alt: string;
  variant?: ProductVisualVariant;
  className?: string;
  aspectClass?: string;
}

const VARIANT_STYLES: Record<
  ProductVisualVariant,
  { bg: string; iconColor: string; accent: string; Icon: typeof Wrench; label: string }
> = {
  hardware: {
    bg: 'bg-gradient-to-br from-slate-100 via-slate-50 to-orange-50',
    iconColor: 'text-[#0F172A]',
    accent: 'text-[#F97316]',
    Icon: Wrench,
    label: 'Ferramentas',
  },
  furniture: {
    bg: 'bg-gradient-to-br from-stone-100 via-slate-50 to-blue-50',
    iconColor: 'text-[#1E3A8A]',
    accent: 'text-[#0F172A]',
    Icon: Sofa,
    label: 'Mobiliário',
  },
  solar: {
    bg: 'bg-gradient-to-br from-sky-50 via-white to-emerald-50',
    iconColor: 'text-[#1E3A8A]',
    accent: 'text-[#10B981]',
    Icon: Zap,
    label: 'Energia & Eletrónica',
  },
  construction: {
    bg: 'bg-gradient-to-br from-orange-50 via-stone-50 to-slate-100',
    iconColor: 'text-[#9A3412]',
    accent: 'text-[#0F172A]',
    Icon: Building2,
    label: 'Construção',
  },
  electrical: {
    bg: 'bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#1E3A8A]',
    iconColor: 'text-white',
    accent: 'text-[#F97316]',
    Icon: Zap,
    label: 'Material Elétrico',
  },
  paint: {
    bg: 'bg-gradient-to-br from-slate-100 via-white to-emerald-50',
    iconColor: 'text-[#1E3A8A]',
    accent: 'text-[#10B981]',
    Icon: PaintBucket,
    label: 'Acabamentos & Tintas',
  },
};

export function MediaFallback({
  src,
  alt,
  variant = 'hardware',
  className = '',
  aspectClass = 'aspect-[4/3]',
}: MediaFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative w-full overflow-hidden bg-slate-100 ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const config = VARIANT_STYLES[variant] ?? {
    bg: 'bg-slate-100',
    iconColor: 'text-slate-600',
    accent: 'text-slate-400',
    Icon: Package,
    label: 'Artigo CentralAO',
  };
  const IconComp = config.Icon;
  const isDark = variant === 'electrical';

  return (
    <div
      className={`relative w-full overflow-hidden flex flex-col items-center justify-center p-4 ${config.bg} ${aspectClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2.5 ${
          isDark ? 'bg-white/10 ring-1 ring-white/15' : 'bg-white shadow-sm ring-1 ring-slate-200/70'
        }`}
      >
        <IconComp className={`w-6 h-6 ${isDark ? 'text-[#F97316]' : config.iconColor}`} strokeWidth={1.75} />
      </div>
      <span
        className={`text-xs font-medium tracking-tight text-center ${
          isDark ? 'text-slate-200' : 'text-slate-600'
        }`}
      >
        {config.label}
      </span>
      <svg
        className={`absolute inset-0 w-full h-full pointer-events-none ${isDark ? 'opacity-10' : 'opacity-[0.06]'}`}
        viewBox="0 0 200 150"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="170" cy="24" r="36" stroke="currentColor" strokeWidth="1" />
        <circle cx="28" cy="130" r="28" stroke="currentColor" strokeWidth="1" />
        <path d="M0 110 L200 35" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 4" />
      </svg>
    </div>
  );
}
