'use client';

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { PromoBannerProps } from "../data/types";

export default function PromoBanner({
  // ===== DATA =====
  title = "تخفیف ویژه تابستانه",
  subtitle = "تا ۵۰٪ تخفیف",
  description = "با کد تخفیف SUMMER50 از تخفیف ویژه خرید اول استفاده کنید.",
  imageUrl,
  imageAlt = "Promo banner",
  imagePosition = "right",
  ctaText = "همین حالا خرید کنید",
  ctaLink = "/products",
  ctaSecondaryText,
  ctaSecondaryLink = "/about",
  badgeText = "🔥 پیشنهاد ویژه",

  // ===== COLORS =====
  color = "#f43f5e",
  bgColor = "var(--ult-background)",
  bgOpacity = 0.3,
  titleColor = "var(--ult-text-primary)",
  subtitleColor = "var(--ult-text-muted)",
  descriptionColor = "var(--ult-text-secondary)",
  badgeColor,
  badgeTextColor = "var(--ult-text-primary)",
  buttonColor,
  buttonHoverColor,
  buttonTextColor = "var(--ult-text-primary)",
  buttonSize = "lg",

  // ===== SIZING =====
  titleSize = "3xl",
  descriptionSize = "lg",

  // ===== STYLING =====
  className = "",
  glassmorph = false,
  dir = "rtl",
  id = "promo-banner",
}: PromoBannerProps) {
  // ============================================================
  // SIZE MAPS
  // ============================================================

  const titleSizeMap = {
    sm: "text-xl sm:text-2xl",
    md: "text-2xl sm:text-3xl",
    lg: "text-3xl sm:text-4xl",
    xl: "text-4xl sm:text-5xl",
    "2xl": "text-5xl sm:text-6xl",
    "3xl": "text-6xl sm:text-7xl",
  };

  const descriptionSizeMap = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  const buttonSizeMap = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  // ============================================================
  // GLASSMORPH
  // ============================================================

  const glassStyles = glassmorph
    ? {
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.08)",
      }
    : {};

  // ============================================================
  // STYLES
  // ============================================================

  const usedBadgeColor = badgeColor || color;
  const usedButtonColor = buttonColor || color;
  const usedButtonHoverColor = buttonHoverColor || color;

  const isImageLeft = imagePosition === "left";
  const isImageRight = imagePosition === "right";
  const isImageTop = imagePosition === "top";
  const isImageBottom = imagePosition === "bottom";

  const hasImage = !!imageUrl;

  // Image position classes
  let imagePositionClasses = "";
  let textPositionClasses = "";
  let containerDirection = "";

  if (isImageLeft) {
    containerDirection = "flex-col md:flex-row";
    imagePositionClasses = "md:order-1";
    textPositionClasses = "md:order-2 md:text-right";
  } else if (isImageRight) {
    containerDirection = "flex-col md:flex-row";
    imagePositionClasses = "md:order-2";
    textPositionClasses = "md:order-1 md:text-right";
  } else if (isImageTop) {
    containerDirection = "flex-col";
    imagePositionClasses = "order-1";
    textPositionClasses = "order-2 text-center";
  } else if (isImageBottom) {
    containerDirection = "flex-col";
    imagePositionClasses = "order-2";
    textPositionClasses = "order-1 text-center";
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <section
      id={id}
      dir={dir}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        className="relative overflow-hidden rounded-3xl"
        style={{
          backgroundColor: bgColor,
          opacity: bgOpacity,
          ...glassStyles,
        }}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{
          duration: 0.7,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {/* ===== UNIQUE SHAPE: Rectangle with diagonal cuts ===== */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 0% 30%, 2% 0%)",
            backgroundColor: color,
            opacity: 0.08,
          }}
        />

        <div
          className="absolute top-0 right-0 w-32 h-32 pointer-events-none"
          style={{
            clipPath: "polygon(100% 0, 0 0, 100% 100%)",
            backgroundColor: color,
            opacity: 0.06,
          }}
        />

        <div
          className="absolute bottom-0 left-0 w-32 h-32 pointer-events-none"
          style={{
            clipPath: "polygon(0 100%, 100% 100%, 0 0)",
            backgroundColor: color,
            opacity: 0.06,
          }}
        />

        {/* ===== GLOW BLOBS ===== */}
        <div
          className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-30 blur-3xl"
          style={{ backgroundColor: color }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-30 blur-3xl"
          style={{ backgroundColor: color }}
        />

        {/* ===== CONTENT ===== */}
        <div
          className={`relative z-10 flex ${containerDirection} items-stretch gap-6 md:gap-8 p-6 sm:p-8 lg:p-12`}
        >
          {/* ===== IMAGE ===== */}
          {hasImage && (
            <div
              className={`w-full md:w-1/2 flex items-center justify-center ${imagePositionClasses}`}
            >
              <div
                className="w-full aspect-[4/3] rounded-2xl overflow-hidden"
                style={{
                  boxShadow: `0 0 60px ${color}30`,
                }}
              >
                <img
                  src={imageUrl}
                  alt={imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          {/* ===== TEXT ===== */}
          <div
            className={`flex-1 flex flex-col justify-center ${textPositionClasses} ${
              hasImage ? 'w-full md:w-1/2' : 'w-full'
            }`}
          >
            {/* ===== BADGE ===== */}
            {badgeText && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider mb-3 w-fit"
                style={{
                  backgroundColor: usedBadgeColor,
                  color: badgeTextColor,
                  boxShadow: `0 0 30px ${usedBadgeColor}50`,
                }}
              >
                <Sparkles className="h-3 w-3" />
                {badgeText}
              </motion.div>
            )}

            {/* ===== SUBTITLE ===== */}
            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15, duration: 0.5 }}
                className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.25em] mb-1"
                style={{ color: subtitleColor }}
              >
                {subtitle}
              </motion.p>
            )}

            {/* ===== TITLE ===== */}
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={`font-bold leading-[1.15] tracking-tight ${titleSizeMap[titleSize]}`}
              style={{ color: titleColor }}
            >
              {title}
            </motion.h2>

            {/* ===== DESCRIPTION ===== */}
            {description && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className={`mt-3 max-w-lg leading-relaxed ${descriptionSizeMap[descriptionSize]}`}
                style={{ color: descriptionColor }}
              >
                {description}
              </motion.p>
            )}

            {/* ===== BUTTONS ===== */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              {ctaText && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href={ctaLink}
                    className={`inline-flex items-center gap-2 rounded-full font-semibold transition-all shadow-lg ${buttonSizeMap[buttonSize]}`}
                    style={{
                      backgroundColor: usedButtonColor,
                      color: buttonTextColor,
                      boxShadow: `0 0 40px ${usedButtonColor}40`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = usedButtonHoverColor;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = usedButtonColor;
                    }}
                  >
                    {ctaText}
                    {dir === "rtl" ? (
                      <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:translate-x-[-4px]" />
                    ) : (
                      <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:translate-x-1" />
                    )}
                  </Link>
                </motion.div>
              )}

              {ctaSecondaryText && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href={ctaSecondaryLink}
                    className={`inline-flex items-center gap-2 rounded-full font-medium transition-all ${buttonSizeMap[buttonSize]}`}
                    style={{
                      color: descriptionColor,
                      border: `1px solid ${usedButtonColor}40`,
                    }}
                  >
                    {ctaSecondaryText}
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}