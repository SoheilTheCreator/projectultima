'use client';

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useState, useEffect } from "react";
import { ArrowRight, ShoppingBag, Star, Sparkles, Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { HeroSectionProps, Slide, Stat, FloatingCard } from "../data/types";

// ============================================================
// DEFAULTS
// ============================================================

const defaultSlides: Slide[] = [
  {
    id: 1,
    imageUrl: "/images/hero-1.jpg",
    imageAlt: "Hero 1",
    color: "#f43f5e",
    gradient: "linear-gradient(145deg, rgba(244,63,94,0.4), rgba(244,63,94,0.05))",
  },
  {
    id: 2,
    imageUrl: "/images/hero-2.jpg",
    imageAlt: "Hero 2",
    color: "#22c55e",
    gradient: "linear-gradient(145deg, rgba(34,197,94,0.4), rgba(34,197,94,0.05))",
  },
  {
    id: 3,
    imageUrl: "/images/hero-3.jpg",
    imageAlt: "Hero 3",
    color: "#3b82f6",
    gradient: "linear-gradient(145deg, rgba(59,130,246,0.4), rgba(59,130,246,0.05))",
  },
];

const defaultStats: Stat[] = [
  { label: "محصولات", value: "۵۰۰+" },
  { label: "مشتری", value: "۱۰K+" },
  { label: "تخفیف", value: "۵۰٪" },
];

const defaultFloatingCards: FloatingCard[] = [
  {
    icon: <ShoppingBag className="h-4 w-4" style={{ color: "var(--ult-primary)" }} />,
    title: "ارسال رایگان",
    subtitle: "بالای ۵۰۰K",
    position: "bottom-left",
  },
  {
    icon: <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />,
    title: "۴.۹",
    subtitle: "/۵",
    position: "top-right",
  },
  {
    icon: <Zap className="h-2.5 w-2.5" />,
    title: "فلش",
    subtitle: "",
    position: "bottom-right",
  },
];

// ============================================================
// COMPONENT
// ============================================================

export default function HeroSection({
  // Data
  title = "فروشگاه تخصصی دیجیتال",
  subtitle = "بهترین قیمت‌ها",
  description = "از لپ‌تاپ و گوشی تا لوازم جانبی و گجت‌های هوشمند.",
  slides = defaultSlides,
  ctaText = "شروع خرید",
  ctaLink = "/products",
  ctaSecondaryText = "درباره ما",
  ctaSecondaryLink = "/about",
  badgeText = "🔥 تخفیف ویژه",

  // Styling
  className = "",
  titleClassName = "",
  subtitleClassName = "",
  descriptionClassName = "",
  containerClassName = "",
  imageContainerClassName = "",

  // Colors
  bgColor = "#000000",
  bgOpacity = 0.5,
  titleColor = "var(--ult-text-primary)",
  subtitleColor = "var(--ult-text-muted)",
  descriptionColor = "var(--ult-text-secondary)",
  badgeColor = "var(--ult-primary)",
  badgeTextColor = "var(--ult-text-primary)",
  buttonColor = "var(--ult-primary)",
  buttonHoverColor = "var(--ult-primary-dark)",
  buttonTextColor = "var(--ult-text-primary)",
  buttonSecondaryColor = "transparent",
  buttonSecondaryHoverColor = "rgba(255,255,255,0.05)",

  // Sizing
  minHeight = "calc(100vh - 80px)",
  titleSize = "lg",
  descriptionSize = "md",
  buttonSize = "md",
  imageWidth = "100%",
  imageHeight = "auto",

  // Layout
  imagePosition = "left",
  verticalAlignment = "center",
  containerPadding = "2rem 1.5rem",
  containerMaxWidth = "1280px",
  fullWidth = false,
  transparent = false,
  glassmorph = false,

  // Carousel
  autoSlideInterval = 5000,
  showDots = true,
  showArrows = true,
  showBadge = true,
  showStats = true,
  showFloatingCards = true,
  showRotatedBg = true,

  // Stats & Floating Cards
  stats = defaultStats,
  floatingCards = defaultFloatingCards,

  // Decorative
  decorativeBlobs = true,
  decorativeElement,
  glowEffect = true,

  // Other
  id,
  dir = "rtl",
}: HeroSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [prevColor, setPrevColor] = useState("#000000");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const currentSlide = slides[currentIndex];

  const goToSlide = (index: number) => {
    if (isTransitioning || index === currentIndex) return;
    setDirection(index > currentIndex ? 1 : -1);
    setPrevColor(currentSlide.color);
    setIsTransitioning(true);
    setCurrentIndex(index);
    setTimeout(() => setIsTransitioning(false), 600);
  };

  const nextSlide = () => {
    goToSlide((currentIndex + 1) % slides.length);
  };

  const prevSlide = () => {
    goToSlide((currentIndex - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, autoSlideInterval);
    return () => clearInterval(interval);
  }, [currentIndex, autoSlideInterval]);

  // ============================================================
  // SIZE MAPS
  // ============================================================

  const titleSizeMap = {
    sm: "text-2xl sm:text-3xl",
    md: "text-3xl sm:text-4xl",
    lg: "text-4xl sm:text-5xl lg:text-5xl",
    xl: "text-5xl sm:text-6xl lg:text-7xl",
    "2xl": "text-6xl sm:text-7xl lg:text-8xl",
    "3xl": "text-7xl sm:text-8xl lg:text-9xl",
    "4xl": "text-8xl sm:text-9xl lg:text-[10rem]",
    "5xl": "text-9xl sm:text-[10rem] lg:text-[12rem]",
  };

  const descriptionSizeMap = {
    sm: "text-sm",
    md: "text-base sm:text-lg",
    lg: "text-lg sm:text-xl",
    xl: "text-xl sm:text-2xl",
  };

  const buttonSizeMap = {
    sm: "px-4 py-2 text-xs",
    md: "px-6 py-2.5 text-xs",
    lg: "px-8 py-3.5 text-sm",
  };

  // ============================================================
  // LAYOUT HELPERS
  // ============================================================

  const isImageLeft = imagePosition === "left";
  const flexDirection = isImageLeft ? "lg:flex-row" : "lg:flex-row-reverse";
  const textAlignment = isImageLeft ? "lg:text-right" : "lg:text-left";

  // ============================================================
  // GLASSMORPH STYLES
  // ============================================================

  const glassStyles = glassmorph
    ? {
        backgroundColor: "rgba(255,255,255,0.04)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "2rem",
      }
    : {};

  // ============================================================
  // RENDER FLOATING CARDS
  // ============================================================

  const renderFloatingCard = (card: FloatingCard, idx: number) => {
    const positionClasses = {
      "bottom-left": "absolute -bottom-2 left-2 z-20",
      "top-right": "absolute -top-1 right-2 z-20",
      "bottom-right": "absolute bottom-1 right-2 z-20",
    };

    const cardStyles = {
      "bottom-left": {
        bg: "rgba(0,0,0,0.7)",
        border: "1px solid rgba(255,255,255,0.1)",
        padding: "p-2.5",
        gap: "gap-2.5",
        rounded: "rounded-2xl",
        flex: "flex items-center",
      },
      "top-right": {
        bg: "rgba(0,0,0,0.8)",
        border: "1px solid rgba(250,204,21,0.25)",
        padding: "px-2.5 py-1.5",
        gap: "gap-1.5",
        rounded: "rounded-xl",
        flex: "flex items-center",
      },
      "bottom-right": {
        bg: "var(--ult-primary)",
        border: "none",
        padding: "px-2.5 py-0.5",
        gap: "gap-1",
        rounded: "rounded-full",
        flex: "flex items-center",
      },
    };

    const style = cardStyles[card.position];

    return (
      <motion.div
        key={idx}
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.5 + idx * 0.15, duration: 0.5, type: "spring" }}
        className={`${positionClasses[card.position]} ${style.flex} ${style.gap} ${style.padding} ${style.rounded} backdrop-blur-xl shadow-2xl`}
        style={{
          backgroundColor: style.bg,
          border: style.border,
          color: card.position === "bottom-right" ? "var(--ult-text-primary)" : undefined,
        }}
      >
        {card.position === "bottom-left" && (
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${currentSlide.color}30` }}
          >
            {card.icon}
          </div>
        )}
        {card.position === "bottom-right" && (
          <span className="h-2.5 w-2.5">{card.icon}</span>
        )}
        {card.position === "top-right" && (
          <>
            <span className="h-3.5 w-3.5">{card.icon}</span>
            <span className="text-xs font-bold" style={{ color: "var(--ult-text-primary)" }}>
              {card.title}
            </span>
            <span className="text-[7px]" style={{ color: "var(--ult-text-muted)" }}>
              {card.subtitle}
            </span>
          </>
        )}
        {card.position === "bottom-left" && (
          <div>
            <p className="text-[11px] font-semibold" style={{ color: "var(--ult-text-primary)" }}>
              {card.title}
            </p>
            <p className="text-[8px]" style={{ color: "var(--ult-text-muted)" }}>
              {card.subtitle}
            </p>
          </div>
        )}
        {card.position === "bottom-right" && (
          <span className="text-[8px] font-bold">{card.title}</span>
        )}
      </motion.div>
    );
  };

  // ============================================================
  // RENDER STATS
  // ============================================================

  const renderStats = () => {
    if (!showStats) return null;
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="mt-3 flex flex-wrap gap-4 sm:gap-6"
      >
        {stats.map((stat, idx) => (
          <div key={idx} className="flex flex-col">
            <span
              className="text-lg sm:text-xl font-bold"
              style={{ color: currentSlide.color }}
            >
              {stat.value}
            </span>
            <span
              className="text-[10px] uppercase tracking-wider"
              style={{ color: "var(--ult-text-muted)" }}
            >
              {stat.label}
            </span>
          </div>
        ))}
      </motion.div>
    );
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <section
      id={id}
      dir={dir}
      className={`relative overflow-hidden ${className}`}
      style={{
        minHeight: minHeight,
        display: "flex",
        alignItems:
          verticalAlignment === "top"
            ? "flex-start"
            : verticalAlignment === "bottom"
            ? "flex-end"
            : "center",
        backgroundColor: "transparent",
      }}
    >
      {/* ===== BACKGROUND OVERLAY (ROUNDED) ===== */}
      <motion.div
        className="absolute inset-0 z-0 rounded-3xl m-4 sm:m-6 md:m-8"
        animate={{
          backgroundColor: isTransitioning ? prevColor : bgColor,
          opacity: bgOpacity,
        }}
        transition={{
          duration: 0.6,
          ease: "easeInOut",
        }}
        style={{
          backgroundColor: bgColor,
          opacity: bgOpacity,
        }}
      />

      {/* ===== DECORATIVE BLOBS ===== */}
      {decorativeBlobs && (
        <>
          <motion.div
            className="absolute -top-[30%] -right-[10%] h-[70%] w-[50%] rounded-full blur-3xl z-0"
            animate={{
              backgroundColor: currentSlide.color,
              opacity: 0.15,
            }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-[20%] -left-[10%] h-[50%] w-[40%] rounded-full blur-3xl z-0"
            animate={{
              backgroundColor: currentSlide.color,
              opacity: 0.1,
            }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          />
        </>
      )}

      {/* ===== GRID PATTERN ===== */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* ===== DECORATIVE ELEMENT ===== */}
      {decorativeElement && (
        <div className="absolute bottom-0 right-0 z-0 opacity-20">
          {decorativeElement}
        </div>
      )}

      {/* ===== CONTENT ===== */}
      <div
        className={`relative z-10 mx-auto w-full ${containerClassName}`}
        style={{
          padding: containerPadding,
          maxWidth: fullWidth ? "100%" : containerMaxWidth,
          ...glassStyles,
        }}
      >
        <div
          className={`flex flex-col items-center ${flexDirection} gap-8 lg:gap-10 xl:gap-12`}
        >
          {/* ===== LEFT - TEXT ===== */}
          <div
            className={`order-2 w-full lg:order-1 ${textAlignment} ${
              isImageLeft ? "lg:pr-8 xl:pr-12" : "lg:pl-8 xl:pl-12"
            } px-4 sm:px-6 lg:px-0`}
          >
            {/* Badge */}
            {showBadge && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1, duration: 0.4, type: "spring" }}
                className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                style={{
                  borderColor: currentSlide.color,
                  color: currentSlide.color,
                  backgroundColor: `${currentSlide.color}20`,
                }}
              >
                <Sparkles className="h-3 w-3" />
                {badgeText}
              </motion.div>
            )}

            {/* Subtitle */}
            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className={`mb-1 text-[10px] font-medium uppercase tracking-[0.25em] ${subtitleClassName}`}
                style={{ color: subtitleColor }}
              >
                {subtitle}
              </motion.p>
            )}

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5, ease: "easeOut" }}
              className={`font-bold leading-[1.15] tracking-tight ${titleSizeMap[titleSize]} ${titleClassName}`}
              style={{ color: titleColor }}
            >
              {title}
            </motion.h1>

            {/* Description */}
            {description && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
                className={`mt-2 max-w-md leading-relaxed ${descriptionSizeMap[descriptionSize]} ${descriptionClassName}`}
                style={{ color: descriptionColor }}
              >
                {description}
              </motion.p>
            )}

            {/* Stats */}
            {renderStats()}

            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="mt-4 flex flex-wrap items-center gap-3"
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  href={ctaLink}
                  className={`group inline-flex items-center gap-2 rounded-full font-semibold transition-all shadow-lg ${buttonSizeMap[buttonSize]}`}
                  style={{
                    backgroundColor: currentSlide.color,
                    color: "#ffffff",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "0.85";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "1";
                  }}
                >
                  {ctaText}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>

              {ctaSecondaryText && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href={ctaSecondaryLink}
                    className={`inline-flex items-center gap-2 rounded-full font-medium transition-all ${buttonSizeMap[buttonSize]}`}
                    style={{
                      backgroundColor: buttonSecondaryColor,
                      color: descriptionColor,
                      border: `1px solid ${currentSlide.color}40`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = buttonSecondaryHoverColor;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = buttonSecondaryColor;
                    }}
                  >
                    {ctaSecondaryText}
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </div>

          {/* ===== RIGHT - IMAGE CAROUSEL ===== */}
          <div
            className={`order-1 flex w-full justify-center lg:order-2 ${imageContainerClassName}`}
          >
            <div className="relative w-full max-w-sm sm:max-w-md lg:max-w-lg">
              {/* ===== ROTATED BG ===== */}
              {showRotatedBg && (
                <motion.div
                  key={`rotated-${currentIndex}`}
                  initial={{ opacity: 0, scale: 0.9, rotate: -5 }}
                  animate={{ opacity: 1, scale: 1, rotate: 6 }}
                  exit={{ opacity: 0, scale: 0.9, rotate: 5 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="absolute -bottom-6 -right-6 sm:-bottom-8 sm:-right-8 h-[100%] w-[100%] rounded-3xl z-0"
                  style={{
                    backgroundColor: currentSlide.color,
                    opacity: 0.35,
                    borderRadius: "2.5rem",
                    boxShadow: `0 0 80px ${currentSlide.color}50`,
                  }}
                />
              )}

              {/* ===== FLOATING BLOB #2 ===== */}
              {decorativeBlobs && (
                <motion.div
                  animate={{
                    y: [0, -10, 0],
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute -top-3 -left-3 sm:-top-4 sm:-left-4 h-[30%] w-[30%] rounded-full z-0 blur-2xl"
                  style={{
                    backgroundColor: currentSlide.color,
                    opacity: 0.2,
                  }}
                />
              )}

              {/* ===== IMAGE WRAPPER ===== */}
              <div className="relative p-2 sm:p-3">
                {/* ===== IMAGE WITH GLOW BORDER ===== */}
                <div
                  className="relative z-10 overflow-hidden rounded-3xl p-[2px] sm:p-[3px]"
                  style={{
                    background: `linear-gradient(135deg, ${currentSlide.color}, ${currentSlide.color}80, ${currentSlide.color})`,
                    boxShadow: glowEffect
                      ? `0 0 50px ${currentSlide.color}25`
                      : "none",
                  }}
                >
                  <div
                    className="relative overflow-hidden rounded-3xl"
                    style={{ aspectRatio: "4/3" }}
                  >
                    <AnimatePresence mode="wait" custom={direction}>
                      <motion.img
                        key={currentIndex}
                        src={currentSlide.imageUrl}
                        alt={currentSlide.imageAlt || "Hero"}
                        custom={direction}
                        initial={{
                          x: direction > 0 ? 60 : -60,
                          opacity: 0,
                          scale: 0.92,
                        }}
                        animate={{
                          x: 0,
                          opacity: 1,
                          scale: 1,
                          transition: {
                            duration: 0.6,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        }}
                        exit={{
                          x: direction > 0 ? -60 : 60,
                          opacity: 0,
                          scale: 0.92,
                          transition: {
                            duration: 0.4,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        }}
                        className="h-full w-full object-cover"
                        style={{
                          width: imageWidth,
                          height: imageHeight,
                        }}
                      />
                    </AnimatePresence>

                    {/* ===== DOTS ===== */}
                    {showDots && (
                      <div className="absolute bottom-2 left-1/2 z-30 flex -translate-x-1/2 gap-1.5">
                        {slides.map((slide, idx) => (
                          <button
                            key={idx}
                            onClick={() => goToSlide(idx)}
                            className="rounded-full transition-all duration-300"
                            style={{
                              width: idx === currentIndex ? "1.25rem" : "0.4rem",
                              height: "0.4rem",
                              backgroundColor:
                                idx === currentIndex
                                  ? slide.color
                                  : "rgba(255,255,255,0.3)",
                              boxShadow:
                                idx === currentIndex
                                  ? `0 0 12px ${slide.color}50`
                                  : "none",
                            }}
                            aria-label={`Go to slide ${idx + 1}`}
                          />
                        ))}
                      </div>
                    )}

                    {/* ===== ARROWS ===== */}
                    {showArrows && slides.length > 1 && (
                      <>
                        <button
                          onClick={prevSlide}
                          className="absolute left-2 top-1/2 z-30 -translate-y-1/2 rounded-full p-1.5 transition-all hover:scale-110"
                          style={{
                            backgroundColor: "rgba(0,0,0,0.5)",
                            backdropFilter: "blur(8px)",
                            border: "1px solid rgba(255,255,255,0.1)",
                          }}
                          aria-label="Previous"
                        >
                          <ChevronLeft className="h-4 w-4 text-white" />
                        </button>
                        <button
                          onClick={nextSlide}
                          className="absolute right-2 top-1/2 z-30 -translate-y-1/2 rounded-full p-1.5 transition-all hover:scale-110"
                          style={{
                            backgroundColor: "rgba(0,0,0,0.5)",
                            backdropFilter: "blur(8px)",
                            border: "1px solid rgba(255,255,255,0.1)",
                          }}
                          aria-label="Next"
                        >
                          <ChevronRight className="h-4 w-4 text-white" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* ===== FLOATING CARDS ===== */}
                {showFloatingCards &&
                  floatingCards.map((card, idx) => renderFloatingCard(card, idx))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}