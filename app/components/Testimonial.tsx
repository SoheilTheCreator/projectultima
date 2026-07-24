'use client';

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";

// ============================================================
// TYPES
// ============================================================

export interface TestimonialItem {
  id: string | number;
  name: string;
  role?: string;
  avatar?: string;
  content: string;
  rating: number;
  date?: string;
  color?: string;
}

export interface TestimonialProps {
  testimonials?: TestimonialItem[];
  title?: string;
  subtitle?: string;
  autoSlideInterval?: number;
  className?: string;

  // ===== GLASSMORPH BG PROPS =====
  bgColor?: string;
  bgOpacity?: number;
  rotateDeg?: number;
  bgScale?: number;
  bgRoundness?: string;      // Tailwind rounded class – default: "rounded-3xl"
  xOffset?: number;          // horizontal offset in px – default: 0
  yOffset?: number;          // vertical offset in px – default: 0

  // ===== CARD PROPS =====
  scale?: number;
  cardWidth?: string;

  glassmorph?: boolean;
  dir?: 'rtl' | 'ltr';
  id?: string;
  showArrows?: boolean;
  showDots?: boolean;
  pauseOnHover?: boolean;
}

// ============================================================
// DUMMY DATA
// ============================================================

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 1,
    name: "احمد رضایی",
    role: "مدیر عامل شرکت نوآوران",
    avatar: "/avatars/1.jpg",
    content: "کیفیت محصولات و سرعت ارسال فراتر از انتظار ما بود. تیم پشتیبانی بسیار حرفه‌ای و پاسخگو هستند. قطعاً همکاری ادامه‌دار خواهد بود.",
    rating: 5,
    date: "۱۴۰۳/۰۱/۱۵",
    color: "#f43f5e",
  },
  {
    id: 2,
    name: "سارا محمدی",
    role: "طراح ارشد UX",
    avatar: "/avatars/2.jpg",
    content: "تنوع محصولات و قیمت‌های رقابتی باعث شد این فروشگاه را به همه همکارانم پیشنهاد کنم. تجربه خرید بسیار لذت‌بخشی بود و قطعاً بازخواهم گشت.",
    rating: 4.5,
    date: "۱۴۰۳/۰۲/۰۳",
    color: "#3b82f6",
  },
  {
    id: 3,
    name: "علی کریمی",
    role: "مدیر فروش",
    avatar: "/avatars/3.jpg",
    content: "بیش از ۱۰ سال است که با این مجموعه همکاری دارم. از نظر اعتماد و کیفیت، یکی از بهترین‌های بازار هستند. پیشنهاد می‌کنم حتماً امتحان کنید.",
    rating: 5,
    date: "۱۴۰۳/۰۲/۱۸",
    color: "#22c55e",
  },
  {
    id: 4,
    name: "مریم حسینی",
    role: "کارآفرین و بنیانگذار استارتاپ",
    avatar: "/avatars/4.jpg",
    content: "ارسال رایگان و بسته‌بندی عالی نشان از professionalism بالای این تیم داره. حتماً دوباره خرید خواهم کرد و به دوستانم هم پیشنهاد می‌دم.",
    rating: 4,
    date: "۱۴۰۳/۰۳/۰۵",
    color: "#a855f7",
  },
  {
    id: 5,
    name: "رضا نوروزی",
    role: "مدیر بازاریابی",
    avatar: "/avatars/5.jpg",
    content: "بهترین تجربه خرید آنلاین را داشتم. پشتیبانی ۲۴ ساعته و پاسخگویی سریع، این فروشگاه را از رقبا متمایز کرده است. عالی بود!",
    rating: 5,
    date: "۱۴۰۳/۰۳/۱۲",
    color: "#f59e0b",
  },
];

// ============================================================
// COMPONENT
// ============================================================

export default function Testimonial({
  testimonials = DEFAULT_TESTIMONIALS,
  title = "نظرات مشتریان",
  subtitle = "آنچه دیگران درباره ما می‌گویند",
  autoSlideInterval = 3000,
  className = "",

  // ===== GLASSMORPH BG =====
  bgColor = "#000000",
  bgOpacity = 0.1,
  rotateDeg = 45,
  bgScale = 1,
  bgRoundness = "rounded-3xl",
  xOffset = 0,
  yOffset = 0,

  // ===== CARD =====
  scale = 1,
  cardWidth = "w-11/12",

  glassmorph = true,
  dir = "rtl",
  id = "testimonials",
  showArrows = true,
  showDots = true,
  pauseOnHover = true,
}: TestimonialProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const totalItems = testimonials.length;
  const currentItem = testimonials[currentIndex];
  const accentColor = currentItem?.color || "var(--ult-primary)";

  // ============================================================
  // NAVIGATION
  // ============================================================

  const goToNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % totalItems);
  };

  const goToPrev = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + totalItems) % totalItems);
  };

  const goToSlide = (index: number) => {
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  // ============================================================
  // TOUCH SWIPE
  // ============================================================

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const currentX = e.touches[0].clientX;
    const diff = touchStartX.current - currentX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToNext();
      } else {
        goToPrev();
      }
      touchStartX.current = null;
    }
  };

  const handleTouchEnd = () => {
    touchStartX.current = null;
  };

  // ============================================================
  // AUTO SLIDE
  // ============================================================

  useEffect(() => {
    if (isPaused || totalItems <= 1) return;
    const interval = setInterval(goToNext, autoSlideInterval);
    return () => clearInterval(interval);
  }, [currentIndex, autoSlideInterval, isPaused, totalItems]);

  // ============================================================
  // RENDER STARS
  // ============================================================

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

    return (
      <div className="flex items-center gap-0.5" dir="ltr">
        {[...Array(fullStars)].map((_, i) => (
          <Star
            key={`full-${i}`}
            className="h-4 w-4 fill-yellow-400 text-yellow-400"
          />
        ))}
        {hasHalf && (
          <Star className="h-4 w-4 fill-yellow-400/50 text-yellow-400" />
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <Star
            key={`empty-${i}`}
            className="h-4 w-4 text-white/20"
          />
        ))}
      </div>
    );
  };

  // ============================================================
  // GLASSMORPH CARD STYLES
  // ============================================================

  const cardBg = glassmorph
    ? {
        backgroundColor: `color-mix(in srgb, ${accentColor} 35%, rgba(255,255,255,0.08))`,
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: `2px solid ${accentColor}50`,
        boxShadow: `0 8px 40px ${accentColor}40, inset 0 1px 0 ${accentColor}30`,
      }
    : {
        backgroundColor: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.06)",
      };

  // ============================================================
  // RENDER
  // ============================================================

  if (totalItems === 0) return null;

  return (
    <section
      id={id}
      dir={dir}
      className={`relative flex items-center justify-center py-12 sm:py-16 lg:py-20 ${className}`}
    >
      {/* ===== CONTAINER ===== */}
      <div className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ===== GLASSMORPH BG ===== */}
        <motion.div
          className={`absolute ${bgRoundness} ${cardWidth} mx-auto left-0 right-0`}
          style={{
            aspectRatio: "16/9",
            transformOrigin: "center",
            translateX: xOffset,
            translateY: yOffset,
          }}
          animate={{
            backgroundColor: bgColor,
            opacity: bgOpacity,
            rotate: rotateDeg,
            scale: bgScale,
          }}
          transition={{
            duration: 0.6,
            ease: [0.22, 1, 0.36, 1],
          }}
        />

        {/* ===== CARD ===== */}
        <div
          className="relative w-full mx-auto rounded-3xl shadow-2xl overflow-hidden"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "center",
            ...cardBg,
            minHeight: "320px",
          }}
          ref={containerRef}
          onMouseEnter={() => pauseOnHover && setIsPaused(true)}
          onMouseLeave={() => pauseOnHover && setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* ===== DECORATIVE BLOBS ===== */}
          <div
            className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-30 blur-3xl pointer-events-none"
            style={{ backgroundColor: accentColor }}
          />
          <div
            className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
            style={{ backgroundColor: "var(--ult-primary-light)" }}
          />

          {/* ===== HEADER ===== */}
          <div className="relative z-10 text-center pt-6 sm:pt-8 px-4 sm:px-6">
            <p
              className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.25em]"
              style={{ color: "var(--ult-text-muted)" }}
            >
              {subtitle}
            </p>
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-bold mt-2"
              style={{ color: "var(--ult-text-primary)" }}
            >
              {title}
            </h2>
          </div>

          {/* ===== CONTENT ===== */}
          <div className="relative z-10 px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentIndex}
                custom={direction}
                initial={{
                  opacity: 0,
                  x: direction > 0 ? 40 : -40,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: {
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
                exit={{
                  opacity: 0,
                  x: direction > 0 ? -40 : 40,
                  transition: {
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
                className="py-4"
              >
                <div className="mb-4" style={{ color: accentColor }}>
                  <Quote className="h-8 w-8 opacity-60" />
                </div>

                <p
                  className="text-base sm:text-lg lg:text-xl leading-relaxed"
                  style={{ color: "var(--ult-text-secondary)" }}
                >
                  "{currentItem.content}"
                </p>

                <div className="mt-4">{renderStars(currentItem.rating)}</div>

                <div className="mt-6 flex items-center gap-4">
                  <div
                    className="flex-shrink-0 w-12 h-12 rounded-full overflow-hidden"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.06)",
                      border: `2px solid ${accentColor}50`,
                      boxShadow: `0 0 20px ${accentColor}30`,
                    }}
                  >
                    {currentItem.avatar ? (
                      <img
                        src={currentItem.avatar}
                        alt={currentItem.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-lg font-bold"
                        style={{ color: accentColor }}
                      >
                        {currentItem.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4
                      className="text-sm font-semibold"
                      style={{ color: "var(--ult-text-primary)" }}
                    >
                      {currentItem.name}
                    </h4>
                    {currentItem.role && (
                      <p
                        className="text-xs"
                        style={{ color: "var(--ult-text-muted)" }}
                      >
                        {currentItem.role}
                      </p>
                    )}
                    {currentItem.date && (
                      <p
                        className="text-[10px]"
                        style={{ color: "var(--ult-text-muted)" }}
                      >
                        {currentItem.date}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* ===== DOTS ===== */}
            {showDots && totalItems > 1 && (
              <div className="flex justify-center gap-1.5 mt-4">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => goToSlide(idx)}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: idx === currentIndex ? "1.5rem" : "0.4rem",
                      height: "0.4rem",
                      backgroundColor:
                        idx === currentIndex
                          ? accentColor
                          : "rgba(255,255,255,0.3)",
                      boxShadow:
                        idx === currentIndex
                          ? `0 0 16px ${accentColor}`
                          : "none",
                    }}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            {/* ===== COUNTER ===== */}
            <div
              className="text-center mt-3 text-xs"
              style={{ color: "var(--ult-text-muted)" }}
            >
              {currentIndex + 1} / {totalItems}
            </div>
          </div>

          {/* ===== ARROWS ===== */}
          {showArrows && totalItems > 1 && (
            <>
              <button
                onClick={goToPrev}
                className="absolute left-2 sm:left-4 top-1/2 z-20 -translate-y-1/2 rounded-full p-2 sm:p-2.5 transition-all hover:scale-110 bg-black/40 backdrop-blur-md border border-white/15 shadow-xl"
                style={{ color: "var(--ult-text-primary)" }}
                aria-label="Previous"
              >
                <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
              <button
                onClick={goToNext}
                className="absolute right-2 sm:right-4 top-1/2 z-20 -translate-y-1/2 rounded-full p-2 sm:p-2.5 transition-all hover:scale-110 bg-black/40 backdrop-blur-md border border-white/15 shadow-xl"
                style={{ color: "var(--ult-text-primary)" }}
                aria-label="Next"
              >
                <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}