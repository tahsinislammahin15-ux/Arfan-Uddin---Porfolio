import { useState } from 'react';
import { isPlaceholderValue } from '../../types/cms';

interface MediaFrameProps {
  src?: string | null;
  alt: string;
  label: string;
  sublabel?: string;
  aspectClassName?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function MediaFrame({
  src,
  alt,
  label,
  sublabel,
  aspectClassName = 'aspect-[16/10]',
  className = '',
  loading = 'lazy',
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);
  const showFallback = isPlaceholderValue(src) || hasError;

  if (!showFallback && src) {
    return (
      <div
        className={`relative overflow-hidden rounded-lg border border-surface-border bg-surface-muted ${aspectClassName} ${className}`}
      >
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative flex flex-col justify-between overflow-hidden rounded-lg border border-navy-800 bg-navy-900 p-6 text-white ${aspectClassName} ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(201,162,39,0.20),transparent_60%)]"
      />
      <div className="relative flex items-center justify-between gap-2 text-xs font-medium text-gold-500">
        <span className="truncate font-semibold text-white">Arfan Digital Zone</span>
        <span className="shrink-0 rounded border border-gold-500/40 bg-gold-500/10 px-2 py-0.5 text-[11px] font-medium text-gold-500">
          [Project Screenshot Pending]
        </span>
      </div>
      <div className="relative mt-auto pt-8">
        <p className="text-base font-semibold leading-snug text-white sm:text-lg">
          {label}
        </p>
        {sublabel ? (
          <p className="mt-1 text-xs font-medium text-slate-300 tabular-nums">{sublabel}</p>
        ) : null}
      </div>
    </div>
  );
}
