'use client';

import Link from 'next/link';

interface BannerProps {
  image?: string;
  imageAlt?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  ctaText?: string;
  ctaLink?: string;
  ctaSecondaryText?: string;
  ctaSecondaryLink?: string;
  badgeText?: string;
  bgColor?: string;
  textColor?: string;
  overlayOpacity?: number;
  className?: string;
  dir?: 'rtl' | 'ltr';
}

export function Banner({
  image,
  imageAlt = 'Banner image',
  title,
  subtitle,
  description,
  ctaText,
  ctaLink = '/',
  ctaSecondaryText,
  ctaSecondaryLink = '/',
  badgeText,
  bgColor = 'var(--ult-card-bg)',
  textColor = 'var(--ult-text-primary)',
  overlayOpacity = 0.4,
  className = '',
  dir = 'rtl',
}: BannerProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl ${className}`}
      style={{ backgroundColor: bgColor }}
    >
      {image && (
        <div className="absolute inset-0 z-0">
          <img
            src={image}
            alt={imageAlt}
            className="w-full h-full object-cover"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
          <div
            className="absolute inset-0"
            style={{ backgroundColor: 'rgba(0,0,0,' + overlayOpacity + ')' }}
          />
        </div>
      )}
      <div
        className="relative z-10 flex flex-col items-center justify-center text-center p-6 sm:p-8 lg:p-12 min-h-[160px] sm:min-h-[200px]"
        style={{ color: textColor }}
        dir={dir}
      >
        {badgeText && (
          <span className="inline-block px-3 py-1 mb-2 text-xs font-semibold uppercase tracking-wider rounded-full bg-white/20 backdrop-blur-sm">
            {badgeText}
          </span>
        )}
        {subtitle && (
          <p className="text-sm font-medium uppercase tracking-[0.25em] opacity-80">
            {subtitle}
          </p>
        )}
        {title && (
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mt-1">
            {title}
          </h2>
        )}
        {description && (
          <p className="text-sm sm:text-base max-w-lg mt-2 opacity-90 leading-relaxed">
            {description}
          </p>
        )}
        {(ctaText || ctaSecondaryText) && (
          <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
            {ctaText && (
              <Link
                href={ctaLink}
                className="px-6 py-2.5 rounded-full text-sm font-medium transition hover:opacity-80 shadow-lg"
                style={{
                  backgroundColor: 'var(--ult-primary)',
                  color: '#ffffff',
                }}
              >
                {ctaText}
              </Link>
            )}
            {ctaSecondaryText && (
              <Link
                href={ctaSecondaryLink}
                className="px-6 py-2.5 rounded-full text-sm font-medium transition hover:bg-white/10 border border-white/20"
                style={{ color: 'var(--ult-text-primary)' }}
              >
                {ctaSecondaryText}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}