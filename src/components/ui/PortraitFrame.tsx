import { useState } from 'react';
import { isPlaceholderValue } from '../../types/cms';

interface PortraitFrameProps {
  src?: string | null;
  alt: string;
  name: string;
  roleTitle?: string;
  floatingBadge?: string;
  aspectClassName?: string;
  className?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
  loading?: 'lazy' | 'eager';
}

export function PortraitFrame({
  src,
  alt,
  name,
  roleTitle,
  floatingBadge,
  aspectClassName = 'aspect-[4/5]',
  className = '',
  fetchPriority,
  loading = 'lazy',
}: PortraitFrameProps) {
  const [hasError, setHasError] = useState(false);
  const showFallback = isPlaceholderValue(src) || hasError;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-gold-500/30 bg-navy-950 shadow-2xl shadow-navy-950/40 ring-1 ring-gold-500/20 ${aspectClassName} ${className}`}
    >
      {!showFallback && src ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          fetchPriority={fetchPriority}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        /* Graceful Styled Fallback Card */
        <div
          role="img"
          aria-label={alt}
          className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-navy-950 p-6 text-white"
        >
          {/* Subtle geometric gradient overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(201,162,39,0.22),transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-navy-800/80 blur-2xl"
          />

          <div className="relative flex items-center justify-between text-xs font-semibold text-gold-500">
            <span>Arfan Digital Zone</span>
            <span className="rounded border border-gold-500/40 bg-gold-500/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold-500">
              Official
            </span>
          </div>

          <div className="relative my-auto flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-gold-500/50 bg-navy-900 text-xl font-bold tracking-wider text-gold-500 shadow-inner">
              AU
            </div>
            <p className="mt-4 text-lg font-bold text-white sm:text-xl">{name}</p>
            {roleTitle ? (
              <p className="mt-1 text-xs text-slate-300">{roleTitle}</p>
            ) : null}
          </div>

          <div className="relative border-t border-navy-800 pt-3 text-center text-[11px] text-slate-400">
            Facebook Marketing & Social Media Ads Specialist
          </div>
        </div>
      )}

      {/* Floating minimal brand badge */}
      {floatingBadge ? (
        <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-md border border-gold-500/40 bg-navy-950/90 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
          <span>{floatingBadge}</span>
        </div>
      ) : null}
    </div>
  );
}
