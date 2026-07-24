'use client';

import Link from "next/link";
import { ProductGridProps, GridItem } from "../data/types";
import ProductCard from "./ProductCard";

const defaultItems: GridItem[] = [
  // ===== BIG 2x2 CARD - TOP LEFT =====
  {
    id: 1,
    product: {
      id: 1,
      title: "لپ‌تاپ ایسوس ROG Zephyrus",
      description: "Intel i9-14900HX, 32GB DDR5, 1TB SSD, 16\" OLED 240Hz",
      imageUrl: "/images/product-1.jpg",
      price: 45000000,
      oldPrice: 52000000,
      badge: "🔥 تخفیف ویژه",
      rating: 4.8,
      ctaUrl: "/products/1",
    },
    color: "#f43f5e",
    size: "large",
    gridPosition: { colStart: 1, rowStart: 1 },
  },
  // ===== SMALL CARDS =====
  {
    id: 2,
    product: {
      id: 2,
      title: "هدفون سونی WH-1000XM5",
      description: "حذف نویز، باتری ۳۰ ساعته",
      imageUrl: "/images/product-2.jpg",
      price: 12000000,
      rating: 4.9,
      ctaUrl: "/products/2",
    },
    color: "#3b82f6",
    size: "small",
    gridPosition: { colStart: 3, rowStart: 1 },
  },
  {
    id: 3,
    product: {
      id: 3,
      title: "ساعت اپل Ultra 2",
      description: "۵۰ متر ضدآب، GPS",
      imageUrl: "/images/product-3.jpg",
      price: 22000000,
      badge: "جدید",
      rating: 4.7,
      ctaUrl: "/products/3",
    },
    color: "#22c55e",
    size: "small",
    gridPosition: { colStart: 4, rowStart: 1 },
  },
  {
    id: 4,
    product: {
      id: 4,
      title: "کیبورد مکانیکی رزر",
      description: "سوئیچ سبز، RGB",
      imageUrl: "/images/product-4.jpg",
      price: 8500000,
      oldPrice: 10500000,
      badge: "حراج",
      rating: 4.5,
      ctaUrl: "/products/4",
    },
    color: "#f59e0b",
    size: "small",
    gridPosition: { colStart: 3, rowStart: 2 },
  },
  {
    id: 5,
    product: {
      id: 5,
      title: "موس لاجیتک MX Master 3S",
      description: "بی‌سیم، ۸۰۰۰ DPI",
      imageUrl: "/images/product-5.jpg",
      price: 6500000,
      rating: 4.8,
      ctaUrl: "/products/5",
    },
    color: "#8b5cf6",
    size: "small",
    gridPosition: { colStart: 4, rowStart: 2 },
  },
  {
    id: 6,
    product: {
      id: 6,
      title: "پاوربانک انکر ۲۰۰۰۰mAh",
      description: "شارژ سریع ۶۵W",
      imageUrl: "/images/product-6.jpg",
      price: 3500000,
      rating: 4.6,
      ctaUrl: "/products/6",
    },
    color: "#06b6d4",
    size: "small",
    gridPosition: { colStart: 1, rowStart: 3 },
  },
  {
    id: 7,
    product: {
      id: 7,
      title: "هارد اکسترنال سامسونگ T7",
      description: "۱TB، USB 3.2",
      imageUrl: "/images/product-7.jpg",
      price: 4800000,
      rating: 4.7,
      ctaUrl: "/products/7",
    },
    color: "#ec4899",
    size: "small",
    gridPosition: { colStart: 2, rowStart: 3 },
  },
  // ===== BIG 2x2 CARD - BOTTOM RIGHT =====
  {
    id: 8,
    product: {
      id: 8,
      title: "گوشی سامسونگ S24 Ultra",
      description: "۱۲۸GB، دوربین ۲۰۰MP، S-Pen",
      imageUrl: "/images/product-8.jpg",
      price: 38000000,
      oldPrice: 42000000,
      badge: "پرطرفدار",
      rating: 4.9,
      ctaUrl: "/products/8",
    },
    color: "#a855f7",
    size: "large",
    gridPosition: { colStart: 3, rowStart: 3 },
  },
  {
    id: 9,
    product: {
      id: 9,
      title: "کیس کامپیوتر NZXT H7",
      description: "Flow، RGB",
      imageUrl: "/images/product-9.jpg",
      price: 12000000,
      ctaUrl: "/products/9",
    },
    color: "#14b8a6",
    size: "small",
    gridPosition: { colStart: 1, rowStart: 4 },
  },
  {
    id: 10,
    product: {
      id: 10,
      title: "مانیتور سامسونگ ۴K",
      description: "۳۲ اینچ، ۱۴۴Hz",
      imageUrl: "/images/product-10.jpg",
      price: 28000000,
      rating: 4.7,
      ctaUrl: "/products/10",
    },
    color: "#f97316",
    size: "small",
    gridPosition: { colStart: 2, rowStart: 4 },
  },
];

export default function ProductGrid({
  items = defaultItems,
  title = "محصولات پرفروش",
  subtitle = "بهترین انتخاب‌های هفته",
  ctaText = "مشاهده همه محصولات",
  ctaLink = "/products",
  className = "",
  titleColor = "var(--ult-text-primary)",
  subtitleColor = "var(--ult-text-muted)",
  bgColor = "#000000",
  bgOpacity = 0.3,
  glassmorph = false,
  dir = "rtl",
  id = "product-grid",
}: ProductGridProps) {
  const glassStyles = glassmorph
    ? {
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.08)",
      }
    : {};

  return (
    <section
      id={id}
      dir={dir}
      className={`relative overflow-hidden ${className}`}
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        ...glassStyles,
      }}
    >
      {/* ===== BACKGROUND OVERLAY ===== */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundColor: bgColor,
          opacity: bgOpacity,
        }}
      />

      {/* ===== DECORATIVE BLOBS ===== */}
      <div
        className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-30 blur-3xl"
        style={{ backgroundColor: "#f43f5e" }}
      />
      <div
        className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: "#3b82f6" }}
      />

      {/* ===== HEADER ===== */}
      <div className="relative z-10 flex-shrink-0 flex items-center justify-center text-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div>
          {subtitle && (
            <p
              className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.25em]"
              style={{ color: subtitleColor }}
            >
              {subtitle}
            </p>
          )}
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mt-2"
            style={{ color: titleColor }}
          >
            {title}
          </h2>
          {ctaText && (
            <Link
              href={ctaLink}
              className="inline-flex items-center gap-2 mt-3 sm:mt-4 text-sm font-medium transition hover:opacity-80"
              style={{ color: "var(--ult-primary)" }}
            >
              {ctaText}
              <span className="text-lg">←</span>
            </Link>
          )}
        </div>
      </div>

      {/* ===== GRID ===== */}
      <div className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8 lg:pb-10 min-h-0">
        <div
          className="grid grid-cols-4 gap-3 sm:gap-4 lg:gap-5 h-full"
          style={{
            gridTemplateRows: "1fr 1fr 1fr 1fr",
            minHeight: 0,
          }}
        >
          {items.map((item, index) => {
            const isLarge = item.size === "large";
            const colSpan = isLarge ? 2 : 1;
            const rowSpan = isLarge ? 2 : 1;

            return (
              <div
                key={item.id}
                className="min-h-0"
                style={{
                  gridColumn: `${item.gridPosition.colStart} / span ${colSpan}`,
                  gridRow: `${item.gridPosition.rowStart} / span ${rowSpan}`,
                  height: "100%",
                  width: "100%",
                }}
              >
                <ProductCard
                  product={item.product}
                  color={item.color}
                  isLarge={isLarge}
                  delay={index * 0.06}
                  className="h-full w-full"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}