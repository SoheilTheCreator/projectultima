import { ReactNode } from "react";

export interface Slide {
  id: number;
  imageUrl: string;
  imageAlt: string;
  color: string;
  gradient?: string;
}

export interface Stat {
  label: string;
  value: string;
}

export interface FloatingCard {
  icon: ReactNode;
  title: string;
  subtitle: string;
  position: 'bottom-left' | 'top-right' | 'bottom-right';
}

// ============================================================
// Product Grid Types
// ============================================================

export interface Product {
  id: string | number;
  title: string;
  description?: string;
  imageUrl: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  rating?: number;
  colors?: string[];
  ctaUrl: string;
}

export interface GridItem {
  id: string | number;
  product: Product;
  color: string;
  size: 'small' | 'large';
  gridPosition: {
    colStart: number; // 1-4
    rowStart: number; // 1-4
  };
}

export interface ProductGridProps {
  items?: GridItem[];
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  className?: string;
  titleColor?: string;
  subtitleColor?: string;
  bgColor?: string;
  bgOpacity?: number;
  glassmorph?: boolean;
  animate?: boolean;
  animationSpeed?: number;
  dir?: 'rtl' | 'ltr';
  id?: string;
}

// ============================================================
// Hero Props
// ============================================================

export interface HeroSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  slides?: Slide[];
  ctaText?: string;
  ctaLink?: string;
  ctaSecondaryText?: string;
  ctaSecondaryLink?: string;
  badgeText?: string;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
  descriptionClassName?: string;
  containerClassName?: string;
  imageContainerClassName?: string;
  bgColor?: string;
  bgOpacity?: number;
  titleColor?: string;
  subtitleColor?: string;
  descriptionColor?: string;
  badgeColor?: string;
  badgeTextColor?: string;
  buttonColor?: string;
  buttonHoverColor?: string;
  buttonTextColor?: string;
  buttonSecondaryColor?: string;
  buttonSecondaryHoverColor?: string;
  minHeight?: string | number;
  titleSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
  descriptionSize?: 'sm' | 'md' | 'lg' | 'xl';
  buttonSize?: 'sm' | 'md' | 'lg';
  imageWidth?: string;
  imageHeight?: string;
  imagePosition?: 'left' | 'right';
  verticalAlignment?: 'top' | 'center' | 'bottom';
  containerPadding?: string;
  containerMaxWidth?: string;
  fullWidth?: boolean;
  transparent?: boolean;
  glassmorph?: boolean;
  autoSlideInterval?: number;
  showDots?: boolean;
  showArrows?: boolean;
  showBadge?: boolean;
  showStats?: boolean;
  showFloatingCards?: boolean;
  showRotatedBg?: boolean;
  stats?: Stat[];
  floatingCards?: FloatingCard[];
  decorativeBlobs?: boolean;
  decorativeElement?: ReactNode;
  glowEffect?: boolean;
  id?: string;
  dir?: 'rtl' | 'ltr';
}

// ============================================================
// Promo Banner Types
// ============================================================

export interface PromoBannerProps {
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
  imagePosition?: 'left' | 'right' | 'top' | 'bottom';
  ctaText?: string;
  ctaLink?: string;
  ctaSecondaryText?: string;
  ctaSecondaryLink?: string;
  badgeText?: string;
  color?: string;
  bgColor?: string;
  bgOpacity?: number;
  className?: string;
  titleColor?: string;
  subtitleColor?: string;
  descriptionColor?: string;
  badgeColor?: string;
  badgeTextColor?: string;
  buttonColor?: string;
  buttonHoverColor?: string;
  buttonTextColor?: string;
  buttonSize?: 'sm' | 'md' | 'lg';
  titleSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  descriptionSize?: 'sm' | 'md' | 'lg';
  glassmorph?: boolean;
  dir?: 'rtl' | 'ltr';
  id?: string;
}

// app/data/types.ts – add this section

export interface TestimonialItem {
  id: string | number;
  name: string;
  role?: string;
  avatar?: string;
  content: string;
  rating: number;
  date?: string;
}

export interface TestimonialProps {
  testimonials: TestimonialItem[];
  title?: string;
  subtitle?: string;
  autoSlideInterval?: number;
  className?: string;
  bgColor?: string;
  bgOpacity?: number;
  glassmorph?: boolean;
  dir?: 'rtl' | 'ltr';
  id?: string;
  showArrows?: boolean;
  showDots?: boolean;
  pauseOnHover?: boolean;
}