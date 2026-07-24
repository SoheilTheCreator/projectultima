'use client';

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { ShoppingBag, Star } from "lucide-react";
import { Product } from "../data/types";

interface ProductCardProps {
  product: Product;
  color: string;
  isLarge?: boolean;
  className?: string;
  delay?: number;
}

export default function ProductCard({
  product,
  color,
  isLarge = false,
  className = "",
  delay = 0,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  return (
    <motion.div
      className={`relative overflow-hidden rounded-3xl group h-full w-full ${className}`}
      style={{
        backgroundColor: `${color}30`,
        border: `1px solid ${color}50`,
        boxShadow: `0 0 80px ${color}20`,
      }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.7,
        delay: delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{
        scale: 1.02,
        transition: { duration: 0.3 },
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ===== VIBRANT COLOR BACKGROUND ===== */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `radial-gradient(circle at 30% 30%, ${color}DD, ${color}60 60%, transparent 85%)`,
        }}
      />

      {/* ===== GLOW BLOBS ===== */}
      <div
        className="absolute -top-32 -right-32 w-64 h-64 rounded-full opacity-50 blur-3xl"
        style={{ backgroundColor: color }}
      />
      <div
        className="absolute -bottom-32 -left-32 w-64 h-64 rounded-full opacity-50 blur-3xl"
        style={{ backgroundColor: color }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] rounded-full opacity-30 blur-2xl"
        style={{ backgroundColor: color }}
      />

      {/* ===== BADGE ===== */}
      {product.badge && (
        <div
          className={`absolute top-3 right-3 sm:top-4 sm:right-4 z-20 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full font-bold uppercase tracking-wider ${
            isLarge ? 'text-xs sm:text-sm' : 'text-[8px] sm:text-[10px]'
          }`}
          style={{
            backgroundColor: color,
            color: "#ffffff",
            boxShadow: `0 0 30px ${color}80`,
          }}
        >
          {product.badge}
        </div>
      )}

      {/* ===== IMAGE - SQUARE ===== */}
      <div className="relative z-10 flex flex-col h-full p-4 sm:p-5 lg:p-6">
        <div
          className={`w-full aspect-square mx-auto flex items-center justify-center ${
            isLarge ? 'max-h-[200px] sm:max-h-[260px] lg:max-h-[320px]' : 'max-h-[120px] sm:max-h-[160px]'
          }`}
        >
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-full h-full object-cover rounded-2xl"
            style={{
              filter: isHovered ? "brightness(1.05) contrast(1.05)" : "brightness(1)",
              transition: "filter 0.4s ease",
            }}
          />
        </div>

        {/* ===== TEXT ===== */}
        <div className={`flex-1 ${isLarge ? 'mt-4' : 'mt-2'} space-y-0.5 sm:space-y-1 min-h-0`}>
          <h3
            className={`font-bold leading-tight line-clamp-2 ${
              isLarge ? 'text-base sm:text-xl lg:text-2xl' : 'text-xs sm:text-sm'
            }`}
            style={{ color: "var(--ult-text-primary)" }}
          >
            {product.title}
          </h3>

          {product.description && (
            <p
              className={`line-clamp-2 ${
                isLarge ? 'text-xs sm:text-sm' : 'text-[9px] sm:text-[10px]'
              }`}
              style={{ color: "var(--ult-text-muted)" }}
            >
              {product.description}
            </p>
          )}

          {/* ===== RATING ===== */}
          {product.rating && (
            <div className="flex items-center gap-1">
              <Star
                className={`${
                  isLarge ? 'h-3 w-3 sm:h-4 sm:w-4' : 'h-2 w-2 sm:h-2.5 sm:w-2.5'
                } fill-yellow-400 text-yellow-400`}
              />
              <span
                className={`font-medium ${
                  isLarge ? 'text-xs sm:text-sm' : 'text-[9px] sm:text-xs'
                }`}
                style={{ color: "var(--ult-text-secondary)" }}
              >
                {product.rating}
              </span>
            </div>
          )}

          {/* ===== PRICE ===== */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`font-bold ${
                isLarge ? 'text-lg sm:text-2xl' : 'text-sm sm:text-base'
              }`}
              style={{ color: color }}
            >
              {formatPrice(product.price)}
              <span
                className={`font-normal mr-0.5 ${
                  isLarge ? 'text-xs sm:text-sm' : 'text-[8px] sm:text-[10px]'
                }`}
              >
                تومان
              </span>
            </span>
            {product.oldPrice && (
              <span
                className={`line-through ${
                  isLarge ? 'text-xs sm:text-sm' : 'text-[8px] sm:text-[10px]'
                }`}
                style={{ color: "var(--ult-text-muted)" }}
              >
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>
        </div>

        {/* ===== HOVER BUTTON - SMOOTH, NO VANISH ===== */}
        <motion.div
          className={`absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 z-20 ${
            isLarge ? 'bottom-6 sm:bottom-8 left-6 sm:left-8 right-6 sm:right-8' : ''
          }`}
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: isHovered ? 1 : 0,
            y: isHovered ? 0 : 12,
          }}
          transition={{
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <Link
            href={product.ctaUrl}
            className={`w-full flex items-center justify-center gap-2 rounded-full font-semibold transition-all hover:opacity-90 ${
              isLarge ? 'py-3 sm:py-4 text-sm sm:text-base' : 'py-1.5 sm:py-2 text-xs sm:text-sm'
            }`}
            style={{
              backgroundColor: color,
              color: "#ffffff",
              boxShadow: `0 0 40px ${color}60`,
            }}
          >
            <ShoppingBag
              className={`${
                isLarge ? 'h-4 w-4 sm:h-5 sm:w-5' : 'h-3 w-3 sm:h-4 sm:w-4'
              }`}
            />
            مشاهده محصول
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}