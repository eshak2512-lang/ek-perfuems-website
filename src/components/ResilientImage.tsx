import { useState } from 'react';
import { LEGACY_IMAGE_MAP } from '../data/catalog';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'E.K PERFUMES',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = LEGACY_IMAGE_MAP[src] || src;

  if (!resolvedSrc || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4EFE6] via-[#EAE2D3] to-[#DFD4C0] text-[#171717] p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#8C6829]"
        >
          <rect x="13" y="4" width="10" height="5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M15 9V12H21V9" stroke="currentColor" strokeWidth="1.5" />
          <rect x="9" y="12" width="18" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <line x1="13" y1="21" x2="23" y2="21" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span className="font-display text-lg font-semibold tracking-wide text-[#171717]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
