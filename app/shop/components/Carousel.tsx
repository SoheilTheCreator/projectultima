'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { apiUrl } from '@/lib/config';
import { ProductCard } from '@/app/shop/components/ProductCard';

interface CarouselProps {
  carousel_id: number;
  title?: string;
  subtitle?: string;
  className?: string;
  dir?: 'rtl' | 'ltr';
}

export default function Carousel({
  carousel_id,
  title,
  subtitle,
  className = '',
  dir = 'rtl',
}: CarouselProps) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [carouselTitle, setCarouselTitle] = useState<string>('');
  const [carouselSubtitle, setCarouselSubtitle] = useState<string>('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCarouselProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(
          apiUrl(`/shop/carousels.php?action=get_products&id=${carousel_id}&clientId=1`)
        );
        if (!res.ok) throw new Error('Failed to fetch carousel products');
        const json = await res.json();

        if (json.carousel) {
          setCarouselTitle(title || json.carousel.title || '');
          setCarouselSubtitle(subtitle || json.carousel.subtitle || '');
        }
        setProducts(json.products || []);
      } catch (err) {
        console.error('Error fetching carousel:', err);
        setError('خطا در دریافت محصولات کاروسل');
      } finally {
        setLoading(false);
      }
    };

    if (carousel_id) fetchCarouselProducts();
  }, [carousel_id, title, subtitle]);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -scrollContainerRef.current.clientWidth * 0.8,
        behavior: 'smooth',
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: scrollContainerRef.current.clientWidth * 0.8,
        behavior: 'smooth',
      });
    }
  };

  if (loading) {
    return (
      <div className={`py-4 ${className}`} dir={dir}>
        {carouselTitle && (
          <div className="h-8 bg-white/10 rounded w-48 animate-pulse mb-2" />
        )}
        {carouselSubtitle && (
          <div className="h-4 bg-white/10 rounded w-64 animate-pulse mb-4" />
        )}
        <div className="flex gap-4 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-48 sm:w-56 lg:w-64 h-72 bg-white/10 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || products.length === 0) return null;

  return (
    <div className={`relative py-4 ${className}`} dir={dir}>
      {(carouselTitle || carouselSubtitle) && (
        <div className="mb-4">
          {carouselTitle && (
            <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--ult-text-primary)' }}>
              {carouselTitle}
            </h2>
          )}
          {carouselSubtitle && (
            <p className="text-sm" style={{ color: 'var(--ult-text-muted)' }}>
              {carouselSubtitle}
            </p>
          )}
        </div>
      )}
      <div className="relative group">
        <button
          onClick={scrollLeft}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 text-white hover:bg-black/60 transition-opacity opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label="اسلاید به چپ"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 text-white hover:bg-black/60 transition-opacity opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label="اسلاید به راست"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-4 hide-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {products.map((product) => (
            <div key={product.XID} className="flex-shrink-0 w-48 sm:w-56 lg:w-64">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}