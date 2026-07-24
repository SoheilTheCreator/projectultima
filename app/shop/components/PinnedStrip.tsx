'use client';

import Link from 'next/link';
import { useState } from 'react';
import { X } from 'lucide-react';

interface PinnedStripProps {
  content: string;
  link?: string;
  linkText?: string;
  bgColor?: string;
  textColor?: string;
  height?: number; // in vh – default: 14
  isActive?: boolean;
  isClosable?: boolean;
  className?: string;
  dir?: 'rtl' | 'ltr';
}

export function PinnedStrip({
  content,
  link,
  linkText,
  bgColor = 'var(--ult-primary)',
  textColor = '#ffffff',
  height = 14,
  isActive = true,
  isClosable = true,
  className = '',
  dir = 'rtl',
}: PinnedStripProps) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isActive || !isVisible) return null;

  return (
    <div
      className={`relative w-full flex items-center justify-center px-4 transition-all ${className}`}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        minHeight: `${height}vh`,
        maxHeight: `${height}vh`,
      }}
      dir={dir}
    >
      <div className="flex items-center gap-2 sm:gap-4 text-center text-sm sm:text-base">
        <span>{content}</span>
        {link && linkText && (
          <Link
            href={link}
            className="font-semibold underline underline-offset-2 hover:opacity-80 transition"
            style={{ color: textColor }}
          >
            {linkText}
          </Link>
        )}
      </div>

      {isClosable && (
        <button
          onClick={() => setIsVisible(false)}
          className="absolute right-3 sm:right-6 p-1 rounded-full hover:bg-white/10 transition"
          aria-label="بستن"
          style={{ color: textColor }}
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      )}
    </div>
  );
}