// lib/componentRegistry.ts

import HeroSection from '@/app/components/HeroSection';
import ProductGrid from '@/app/components/ProductGrid';
import Testimonial from '@/app/components/Testimonial';
import PromoBanner from '@/app/components/PromoBanner';
import BrandStrip from '@/app/components/BrandStrip';
import Carousel from '@/app/shop/components/Carousel'; // ← NEW

export const componentRegistry = {
  hero: HeroSection,
  grid: ProductGrid,
  testimonial: Testimonial,
  banner: PromoBanner,
  brand: BrandStrip,
  carousel: Carousel, // ← NEW
} as const;

export type ComponentType = keyof typeof componentRegistry;

export function getComponent(type: string) {
  return componentRegistry[type as ComponentType] || null;
}