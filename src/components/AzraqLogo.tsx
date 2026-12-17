import React from 'react';

interface AzraqLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'nav' | number;
  variant?: 'emblem' | 'icon-only' | 'badge' | 'full' | 'pill';
  surface?: 'transparent' | 'light' | 'pill';
  showText?: boolean;
  priority?: boolean;
}

const SIZE_HEIGHT_MAP: Record<Exclude<NonNullable<AzraqLogoProps['size']>, number | 'nav'>, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 52,
  xl: 68,
};

/**
 * Official Azraq Trips Brand Logo Component.
 * Uses the authentic horizontal Azraq Trips 08C ribbon monogram and wordmark
 * with strict aspect-ratio preservation (`object-fit: contain`), zero cropping,
 * and optional crisp light surface backing for clear visibility across dark or glass headers.
 */
export const AzraqLogo: React.FC<AzraqLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
  surface,
  priority = false,
}) => {
  const isResponsiveNav = size === 'nav';
  const heightPx = typeof size === 'number' ? size : isResponsiveNav ? undefined : SIZE_HEIGHT_MAP[size] || 40;

  const resolvedSurface: 'transparent' | 'light' | 'pill' =
    surface ??
    (variant === 'badge' || variant === 'pill' ? 'pill' : 'transparent');

  const logoElement = (
    <picture className="inline-flex items-center justify-center shrink-0 w-auto max-w-full">
      <source srcSet="/images/brand/azraq-trips-logo.webp?v=08c" type="image/webp" />
      <img
        src="/images/brand/azraq-trips-logo.png?v=08c"
        alt="Azraq Trips — Official Travel Brand Logo"
        width={1032}
        height={210}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        draggable={false}
        style={heightPx ? { height: `${heightPx}px`, width: 'auto' } : undefined}
        className={`max-w-full object-contain select-none block ${
          isResponsiveNav ? 'w-[120px] sm:w-[146px] h-auto' : ''
        }`}
      />
    </picture>
  );

  if (resolvedSurface === 'pill' || resolvedSurface === 'light') {
    return (
      <span
        className={`inline-flex items-center justify-center bg-white/95 border border-[#071A33]/10 shadow-[0_2px_10px_rgba(7,26,51,0.08)] rounded-xl px-2.5 py-1.5 shrink-0 ${className}`}
      >
        {logoElement}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>
      {logoElement}
    </span>
  );
};

export default AzraqLogo;
