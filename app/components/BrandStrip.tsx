'use client';

import { motion, useMotionValue } from "framer-motion";
import Link from "next/link";
import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// TYPES
// ============================================================

interface BrandItem {
  label: string;
  imgUrl: string;
  ctaUrl?: string;
}

interface BrandStripProps {
  strips?: BrandItem[][];   // 2D – each inner array is a strip
  logos?: BrandItem[];      // 1D – single strip (alternative to strips)
  speed?: number;
  direction?: 'left' | 'right' | 'alternate';
  className?: string;
  bgColor?: string;
  bgOpacity?: number;
  glassmorph?: boolean;
  gap?: number;
  itemWidth?: number;
  itemHeight?: number;
  showTooltip?: boolean;
  dir?: 'rtl' | 'ltr';
  id?: string;
}

// ============================================================
// STRIP COMPONENT
// ============================================================

interface StripProps {
  items: BrandItem[];
  speed: number;
  direction: 'left' | 'right';
  gap: number;
  itemWidth: number;
  itemHeight: number;
  showTooltip: boolean;
  dir: 'rtl' | 'ltr';
}

function Strip({
  items,
  speed,
  direction,
  gap,
  itemWidth,
  itemHeight,
  showTooltip,
  dir,
}: StripProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredItemIndex, setHoveredItemIndex] = useState<number | null>(null);
  const x = useMotionValue(0);

  const loopItems = [...items, ...items, ...items];
  const oneSetWidth = items.length * (itemWidth + gap) - gap;
  const totalWidth = loopItems.length * (itemWidth + gap) - gap;

  useEffect(() => {
    if (isPaused) return;
    if (items.length === 0) return;

    let animationId: number;
    let lastTime = performance.now();

    const step = (time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      const stepPx = speed * delta * (direction === 'left' ? -1 : 1);
      let newX = x.get() + stepPx;

      if (direction === 'left') {
        if (newX < -oneSetWidth) {
          newX += oneSetWidth;
        }
      } else {
        if (newX > oneSetWidth) {
          newX -= oneSetWidth;
        }
      }

      x.set(newX);
      animationId = requestAnimationFrame(step);
    };

    animationId = requestAnimationFrame(step);

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [x, speed, direction, oneSetWidth, isPaused, items.length]);

  const handleMouseEnter = (index: number) => {
    setIsPaused(true);
    setHoveredItemIndex(index);
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
    setHoveredItemIndex(null);
  };

  const handleClick = (ctaUrl?: string) => {
    if (ctaUrl) {
      window.location.href = ctaUrl;
    }
  };

  return (
    <div
      className="relative overflow-hidden w-full"
      style={{ height: itemHeight, marginBottom: 16 }}
    >
      <motion.div
        className="flex h-full"
        style={{
          x: x,
          gap: gap,
          width: totalWidth,
        }}
      >
        {loopItems.map((item, idx) => {
          const originalIndex = idx % items.length;
          const isHovered = hoveredItemIndex === originalIndex;

          return (
            <div
              key={`${idx}`}
              className="relative flex-shrink-0 flex items-center justify-center rounded-2xl transition-all cursor-pointer"
              style={{
                width: itemWidth,
                height: itemHeight,
                backgroundColor: isHovered ? 'rgba(255,255,255,0.06)' : 'transparent',
                border: isHovered ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={() => handleMouseEnter(originalIndex)}
              onMouseLeave={handleMouseLeave}
              onClick={() => handleClick(item.ctaUrl)}
            >
              <img
                src={item.imgUrl}
                alt={item.label}
                className="object-contain w-full h-full p-2"
                style={{
                  filter: isHovered
                    ? 'brightness(1.1) contrast(1.05)'
                    : 'brightness(0.7) grayscale(0.4)',
                  transition: 'filter 0.3s ease',
                }}
              />

              {showTooltip && isHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap pointer-events-none"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.85)',
                    backdropFilter: 'blur(8px)',
                    color: 'var(--ult-text-primary)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  {item.label}
                  {item.ctaUrl && (
                    <span className="ml-1.5 text-[8px]" style={{ color: 'var(--ult-text-muted)' }}>
                      ↪
                    </span>
                  )}
                </motion.div>
              )}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function BrandStrip({
  strips: stripsProp,
  logos,
  speed = 30,
  direction = 'alternate',
  className = '',
  bgColor = 'var(--ult-background)',
  bgOpacity = 0.3,
  glassmorph = false,
  gap = 40,
  itemWidth = 120,
  itemHeight = 80,
  showTooltip = true,
  dir = 'rtl',
  id = 'brand-strip',
}: BrandStripProps) {
  // Build strips from props
  let strips: BrandItem[][] = [];

  if (stripsProp && stripsProp.length > 0) {
    strips = stripsProp;
  } else if (logos && logos.length > 0) {
    // If logos is provided, treat it as a single strip
    strips = [logos];
  } else {
    // Fallback to empty array
    strips = [];
  }

  const glassStyles = glassmorph
    ? {
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)',
      }
    : {};

  const getStripDirection = (index: number) => {
    if (direction === 'alternate') {
      return index % 2 === 0 ? 'left' : 'right';
    }
    return direction;
  };

  if (strips.length === 0) {
    return null;
  }

  return (
    <motion.section
      id={id}
      dir={dir}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6 }}
      className={`relative overflow-hidden py-12 sm:py-16 ${className}`}
    >
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundColor: bgColor,
          opacity: bgOpacity,
          ...glassStyles,
        }}
      />

      <div
        className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: 'var(--ult-primary)' }}
      />
      <div
        className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: 'var(--ult-primary-light)' }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {strips.map((strip, idx) => (
          <Strip
            key={idx}
            items={strip}
            speed={speed}
            direction={getStripDirection(idx)}
            gap={gap}
            itemWidth={itemWidth}
            itemHeight={itemHeight}
            showTooltip={showTooltip}
            dir={dir}
          />
        ))}

        {strips.length > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {strips.map((_, idx) => {
              const dir = getStripDirection(idx);
              return (
                <div
                  key={idx}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      dir === 'left'
                        ? 'var(--ult-primary)'
                        : 'var(--ult-text-muted)',
                    opacity: 0.3,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </motion.section>
  );
}