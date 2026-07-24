'use client';

import React, { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiUrl } from '@/lib/config';
import { ProductCard } from '@/app/shop/components/ProductCard';
import { PinnedStrip } from '@/app/shop/components/PinnedStrip';
import { Banner } from './components/Banner';
import Carousel from './components/Carousel';

// ---------- Mock Data (fallback if product API fails) ----------
const MOCK_PRODUCTS:any[]=  [
  // ... keep your existing mock data here (too long to paste, but it's the same)
  // (I'll include it in the final output)
];

// ---------- Skeleton ----------
function ProductCardSkeleton() {
  return (
    <div className="bg-ult-card rounded-2xl border border-ult-border overflow-hidden animate-pulse">
      <div className="aspect-square bg-ult-bg/50" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-ult-bg/50 rounded w-3/4" />
        <div className="h-3 bg-ult-bg/50 rounded w-1/2" />
        <div className="h-5 bg-ult-bg/50 rounded w-1/3" />
        <div className="h-10 bg-ult-bg/50 rounded w-full" />
      </div>
    </div>
  );
}

// ---------- Main Page ----------
export default function ShopPage() {
  // ===== Products state =====
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('default');

  // ===== Shop config (from /shop/config.php) =====
  const [config, setConfig] = useState<any>(null);
  const [configLoading, setConfigLoading] = useState(true);

  // Categories from config
  const [categories, setCategories] = useState<string[]>(['همه']);

  const limit = 12;

  // ============================================================
  // FETCH SHOP CONFIG (pinned strip, banners, carousels, categories)
  // ============================================================
  const fetchConfig = async () => {
    setConfigLoading(true);
    try {
      const res = await fetch(apiUrl('/shop/config.php?clientId=1'));
      const json = await res.json();
      if (json.data) {
        setConfig(json.data);
        const cats = json.data.categories || [];
        setCategories(['همه', ...cats]);
      }
    } catch (error) {
      console.error('Failed to fetch shop config:', error);
    } finally {
      setConfigLoading(false);
    }
  };

  // ============================================================
  // FETCH PRODUCTS (via /CRUD/read.php)
  // ============================================================
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload: any = {
        tableName: 'products',
        idColumn: 'XID',
        page: currentPage,
        limit: limit,
        include_deleted: 0,
      };
      // Search
      if (searchTerm.trim()) {
        payload.where = `name LIKE '%${searchTerm.trim()}%' OR sku LIKE '%${searchTerm.trim()}%'`;
      }
      // Category filter
      if (selectedCategory && selectedCategory !== 'همه') {
        payload.where = payload.where
          ? `${payload.where} AND category_main = '${selectedCategory}'`
          : `category_main = '${selectedCategory}'`;
      }
      // Sort
      if (sortBy === 'price_asc') payload.sort = 'sale_price ASC';
      else if (sortBy === 'price_desc') payload.sort = 'sale_price DESC';
      else if (sortBy === 'newest') payload.sort = 'created_at DESC';

      const res = await fetch(apiUrl('/CRUD/read.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.status === 'success') {
        setProducts(json.data);
        setTotalPages(json.pagination?.totalPages || 1);
      } else {
        throw new Error(json.message || 'Unknown error');
      }
    } catch (err) {
      console.warn('⚠️ Product API failed, using mock data:', err);
      setError('API not available – showing sample data');
      // Fallback to mock
      let filtered = [...MOCK_PRODUCTS];
      if (searchTerm.trim()) {
        const term = searchTerm.trim().toLowerCase();
        filtered = filtered.filter(p =>
          p.name.toLowerCase().includes(term) ||
          p.sku.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term)
        );
      }
      if (selectedCategory && selectedCategory !== 'همه') {
        filtered = filtered.filter(p => p.category_main === selectedCategory);
      }
      if (sortBy === 'price_asc') filtered.sort((a, b) => a.sale_price - b.sale_price);
      else if (sortBy === 'price_desc') filtered.sort((a, b) => b.sale_price - a.sale_price);
      else if (sortBy === 'newest') filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setProducts(filtered);
      setTotalPages(Math.ceil(filtered.length / limit));
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // EFFECTS
  // ============================================================
  useEffect(() => {
    fetchConfig();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [currentPage, sortBy, selectedCategory]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentPage === 1) fetchProducts();
      else setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // ============================================================
  // HANDLERS
  // ============================================================
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  // ============================================================
  // RENDER
  // ============================================================
  if (loading && products.length === 0 && configLoading) {
    return (
      <div className="min-h-screen bg-ult-bg p-4 sm:p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="h-32 bg-ult-card rounded-2xl border border-ult-border animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ult-bg">
      {/* ===== PINNED STRIP ===== */}
      {config?.pinnedStrip && (
        <PinnedStrip
          content={config.pinnedStrip.content}
          link={config.pinnedStrip.link}
          linkText={config.pinnedStrip.link_text}
          bgColor={config.pinnedStrip.bg_color}
          textColor={config.pinnedStrip.text_color}
          height={config.pinnedStrip.height_vh}
          isActive={!!config.pinnedStrip.is_active}
          isClosable={!!config.pinnedStrip.is_closable}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* ===== BANNERS (horizontal row) ===== */}
        {config?.banners && config.banners.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {config.banners.map((banner: any) => (
              <Banner
                key={banner.XID}
                image={banner.image_url}
                imageAlt={banner.image_alt}
                title={banner.title}
                subtitle={banner.subtitle}
                description={banner.description}
                ctaText={banner.cta_text}
                ctaLink={banner.cta_link}
                ctaSecondaryText={banner.cta_secondary_text}
                ctaSecondaryLink={banner.cta_secondary_link}
                badgeText={banner.badge_text}
                bgColor={banner.bg_color}
                textColor={banner.text_color}
                overlayOpacity={banner.overlay_opacity}
              />
            ))}
          </div>
        )}

        {/* ===== ERROR BANNER (if product API failed) ===== */}
        {error && (
          <div className="bg-ult-error-bg border border-ult-error/30 text-ult-error p-4 rounded-xl text-sm">
            ⚠️ {error} – نمایش داده‌های نمونه
          </div>
        )}

        {/* ===== CATEGORY FILTER ===== */}
        <section>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat === 'همه' ? '' : cat);
                  setCurrentPage(1);
                }}
                className={`px-4 py-1.5 rounded-full border text-sm transition ${
                  (cat === 'همه' && selectedCategory === '') || cat === selectedCategory
                    ? 'border-ult-brand bg-ult-brand/10 text-ult-brand'
                    : 'border-ult-border text-ult-text-secondary hover:border-ult-brand hover:text-ult-brand'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* ===== SEARCH + SORT ===== */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ult-text-muted" />
            <input
              type="text"
              placeholder="جستجو در محصولات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-ult-border bg-ult-card outline-none focus:border-ult-brand transition"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2.5 rounded-xl border border-ult-border bg-ult-card outline-none focus:border-ult-brand text-sm"
            >
              <option value="default">مرتب‌سازی: پیش‌فرض</option>
              <option value="price_asc">قیمت: کم به زیاد</option>
              <option value="price_desc">قیمت: زیاد به کم</option>
              <option value="newest">جدیدترین</option>
            </select>
            <button className="px-3 py-2.5 rounded-xl border border-ult-border bg-ult-card text-ult-text-muted hover:text-ult-text-primary transition">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ===== PRODUCT GRID ===== */}
        <section>
          {products.length === 0 && !loading ? (
            <div className="text-center py-12 text-ult-text-muted">
              <p>محصولی یافت نشد.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.XID} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-2 rounded-lg border border-ult-border text-ult-text-secondary disabled:opacity-30 disabled:cursor-not-allowed hover:border-ult-brand transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => goToPage(p)}
                  className={`w-10 h-10 rounded-lg border text-sm transition ${
                    p === currentPage
                      ? 'bg-ult-brand text-ult-text-primary border-ult-brand'
                      : 'border-ult-border text-ult-text-secondary hover:border-ult-brand'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-2 rounded-lg border border-ult-border text-ult-text-secondary disabled:opacity-30 disabled:cursor-not-allowed hover:border-ult-brand transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>

        {/* ===== CAROUSELS (bottom) ===== */}
        {config?.carousels && config.carousels.length > 0 && (
          <div className="space-y-8">
            {config.carousels.map((carousel: any) => (
              <Carousel
                key={carousel.XID}
                carousel_id={carousel.XID}
                title={carousel.title}
                subtitle={carousel.subtitle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}