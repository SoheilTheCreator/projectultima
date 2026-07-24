'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, ShoppingCart, Minus, Plus, Check, AlertCircle } from 'lucide-react';
import { apiUrl } from '@/lib/config';
import { useCart } from '../hooks/useCart';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const productId = parseInt(slug, 10);

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [selectedTier, setSelectedTier] = useState<any>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);

  const { addItem, getTotalItems } = useCart();

  // Fetch product
  useEffect(() => {
    if (!productId || isNaN(productId)) {
      setError('محصول نامعتبر');
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = apiUrl(`/shop/product.php?id=${productId}`);
        const res = await fetch(url);
        const json = await res.json();
        if (json.status === 'success') {
          setProduct(json.data);
          // Set default price tier if any
          if (json.data.price_tiers && json.data.price_tiers.length > 0) {
            setSelectedTier(json.data.price_tiers[0]); // default to first tier
          }
        } else {
          setError(json.message || 'محصول یافت نشد');
        }
      } catch (err) {
        console.error(err);
        setError('خطا در دریافت اطلاعات محصول');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // Get current price based on selected tier or default price
  const getCurrentPrice = () => {
    if (selectedTier) {
      return selectedTier.price;
    }
    return product?.discount_price ?? product?.sale_price ?? 0;
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (product.physical_stock < selectedQuantity) {
      alert('موجودی کافی نیست');
      return;
    }
    setAdding(true);
    addItem(product, selectedQuantity, selectedTier);
    setAdding(false);
    setAddSuccess(true);
    setTimeout(() => setAddSuccess(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-ult-bg p-4 sm:p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-ult-card rounded-2xl border border-ult-border p-8 animate-pulse">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="lg:w-1/2 aspect-square bg-ult-bg/50 rounded-2xl" />
              <div className="lg:w-1/2 space-y-4">
                <div className="h-8 bg-ult-bg/50 rounded w-3/4" />
                <div className="h-4 bg-ult-bg/50 rounded w-1/2" />
                <div className="h-6 bg-ult-bg/50 rounded w-1/3" />
                <div className="h-24 bg-ult-bg/50 rounded" />
                <div className="h-12 bg-ult-bg/50 rounded w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-ult-bg p-4 sm:p-6 flex items-center justify-center">
        <div className="text-center bg-ult-card rounded-2xl border border-ult-border p-8 max-w-md">
          <AlertCircle className="w-16 h-16 text-ult-error mx-auto mb-4" />
          <h2 className="text-xl font-bold text-ult-text-primary mb-2">خطا</h2>
          <p className="text-ult-text-muted">{error || 'محصول یافت نشد'}</p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition"
          >
            <ArrowRight className="w-4 h-4" />
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  const gallery = product.gallery || [];
  const images = [product.image_path, ...gallery].filter(Boolean);
  const currentPrice = getCurrentPrice();
  const hasDiscount = product.discount_price && product.discount_price < product.sale_price;

  return (
    <div className="min-h-screen bg-ult-bg p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="text-sm text-ult-text-muted mb-4 flex items-center gap-2">
          <Link href="/shop" className="hover:text-ult-brand transition">فروشگاه</Link>
          <span>/</span>
          <span className="text-ult-text-secondary">{product.name}</span>
        </div>

        <div className="bg-ult-card rounded-2xl border border-ult-border overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            {/* Image Gallery */}
            <div className="lg:w-1/2 p-4 sm:p-6">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-ult-bg/50">
                {images.length > 0 && images[activeImage] ? (
                  <img
                    src={images[activeImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.png'; }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-ult-text-muted">
                    بدون تصویر
                  </div>
                )}
                {hasDiscount && (
                  <span className="absolute top-2 right-2 bg-ult-error text-white text-xs px-2 py-1 rounded-full">
                    تخفیف
                  </span>
                )}
                {product.is_featured && (
                  <span className="absolute top-2 left-2 bg-ult-brand text-ult-text-primary text-xs px-2 py-1 rounded-full">
                    ویژه
                  </span>
                )}
              </div>
              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`w-16 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 ${
                        idx === activeImage ? 'border-ult-brand' : 'border-transparent'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`تصویر ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.png'; }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="lg:w-1/2 p-4 sm:p-6 flex flex-col">
              <h1 className="text-2xl font-bold text-ult-text-primary">{product.name}</h1>
              <p className="text-sm text-ult-text-muted mt-1">
                SKU: {product.sku} • {product.category_main} {product.category_sub ? `/ ${product.category_sub}` : ''}
              </p>

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {product.tags.map((tag: string, idx: number) => (
                    <span key={idx} className="text-xs bg-ult-primary-bg text-ult-primary px-2 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Price */}
              <div className="mt-4">
                {selectedTier ? (
                  <div>
                    <span className="text-2xl font-bold text-ult-brand">
                      {currentPrice.toLocaleString()} تومان
                    </span>
                    <span className="text-sm text-ult-text-muted mr-2">({selectedTier.tier_name})</span>
                    {hasDiscount && (
                      <span className="text-sm text-ult-text-muted line-through mr-2">
                        {product.sale_price.toLocaleString()} تومان
                      </span>
                    )}
                  </div>
                ) : (
                  <div>
                    <span className="text-2xl font-bold text-ult-brand">
                      {currentPrice.toLocaleString()} تومان
                    </span>
                    {hasDiscount && (
                      <span className="text-sm text-ult-text-muted line-through mr-2">
                        {product.sale_price.toLocaleString()} تومان
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Price Tiers */}
              {product.price_tiers && product.price_tiers.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-ult-text-secondary">انتخاب تیراژ قیمت:</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {product.price_tiers.map((tier: any) => (
                      <button
                        key={tier.XID}
                        onClick={() => setSelectedTier(tier)}
                        className={`px-3 py-1 rounded-full border text-sm transition ${
                          selectedTier?.XID === tier.XID
                            ? 'border-ult-brand bg-ult-brand/10 text-ult-brand'
                            : 'border-ult-border text-ult-text-secondary hover:border-ult-brand'
                        }`}
                      >
                        {tier.tier_name}: {tier.price.toLocaleString()} تومان
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock */}
              <div className="mt-3 text-sm">
                <span className="text-ult-text-secondary">موجودی: </span>
                {product.physical_stock > 0 ? (
                  <span className="text-ult-success">{product.physical_stock} {product.unit || 'عدد'}</span>
                ) : (
                  <span className="text-ult-error">ناموجود</span>
                )}
                {product.reserved_stock > 0 && (
                  <span className="text-xs text-ult-text-muted mr-2">(رزرو: {product.reserved_stock})</span>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div className="mt-4 p-4 bg-ult-bg/30 rounded-xl border border-ult-border/50">
                  <h4 className="text-sm font-bold text-ult-text-secondary mb-1">توضیحات</h4>
                  <p className="text-sm text-ult-text-muted leading-relaxed whitespace-pre-wrap">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Quantity & Add to Cart */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                    className="p-2 rounded-lg border border-ult-border hover:border-ult-brand transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-mono text-lg">{selectedQuantity}</span>
                  <button
                    onClick={() => setSelectedQuantity(selectedQuantity + 1)}
                    className="p-2 rounded-lg border border-ult-border hover:border-ult-brand transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={adding || product.physical_stock < selectedQuantity}
                  className={`flex-1 py-3 px-6 rounded-lg font-bold transition flex items-center justify-center gap-2 ${
                    product.physical_stock < selectedQuantity
                      ? 'bg-ult-border text-ult-text-muted cursor-not-allowed'
                      : 'bg-ult-brand text-ult-text-primary hover:opacity-90'
                  }`}
                >
                  {addSuccess ? (
                    <>
                      <Check className="w-5 h-5" />
                      افزوده شد
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      {adding ? 'در حال افزودن...' : 'افزودن به سبد خرید'}
                    </>
                  )}
                </button>
              </div>

              {/* Cart status */}
              {getTotalItems() > 0 && (
                <Link
                  href="/shop/cart"
                  className="mt-3 text-sm text-ult-brand hover:underline inline-flex items-center gap-1"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {getTotalItems()} کالا در سبد خرید
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}