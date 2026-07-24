'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart } from '../hooks/useCart';

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, getSubtotal, getTotalItems } = useCart();
  const [isLoading, setIsLoading] = useState(false);

  const subtotal = getSubtotal();
  const shipping = subtotal > 500000 ? 0 : 50000;
  const total = subtotal + shipping;
  const itemCount = getTotalItems();

  const handleCheckout = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push('/shop/checkout');
    }, 500);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-ult-bg p-4 sm:p-6 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-ult-card rounded-2xl border border-ult-border p-8 shadow-xl">
            <ShoppingBag className="w-16 h-16 text-ult-text-muted mx-auto mb-4 opacity-30" />
            <h2 className="text-xl font-bold text-ult-text-primary mb-2">سبد خرید خالی است</h2>
            <p className="text-sm text-ult-text-muted mb-6">
              هنوز کالایی به سبد خرید خود اضافه نکرده‌اید.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition"
            >
              <ArrowRight className="w-4 h-4" />
              شروع خرید
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ult-bg p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-ult-text-primary">سبد خرید</h1>
          <span className="text-sm text-ult-text-muted">{itemCount} کالا</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-ult-card rounded-2xl border border-ult-border p-4 flex gap-4 hover:border-ult-border/80 transition"
              >
                {/* Image */}
                <div className="w-24 h-24 rounded-xl bg-ult-bg/50 flex-shrink-0 overflow-hidden">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-ult-text-muted text-xs">
                      بدون تصویر
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <Link
                      href={`/shop/${item.product_xid}`}
                      className="text-sm font-medium text-ult-text-primary hover:text-ult-brand truncate"
                    >
                      {item.product_name}
                    </Link>
                    <button
                      onClick={() => removeItem(item.product_xid)}
                      className="p-1 text-ult-text-muted hover:text-ult-error transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-sm text-ult-text-muted mt-1">
                    {item.unit_price.toLocaleString()} تومان / {item.unit || 'عدد'}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.product_xid, item.quantity - 1)}
                        className="p-1 rounded-lg border border-ult-border hover:border-ult-brand transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-mono w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product_xid, item.quantity + 1)}
                        className="p-1 rounded-lg border border-ult-border hover:border-ult-brand transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-ult-brand">
                      {item.total.toLocaleString()} تومان
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-ult-card rounded-2xl border border-ult-border p-6 shadow-xl sticky top-24">
              <h3 className="text-lg font-bold text-ult-text-primary mb-4">خلاصه سبد خرید</h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-ult-text-muted">جمع کالاها ({itemCount})</span>
                  <span className="font-mono">{subtotal.toLocaleString()} تومان</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ult-text-muted">هزینه ارسال</span>
                  <span className="font-mono">
                    {shipping === 0 ? 'رایگان' : `${shipping.toLocaleString()} تومان`}
                  </span>
                </div>
                <div className="border-t border-ult-border/50 pt-3 flex justify-between font-bold">
                  <span>مجموع</span>
                  <span className="text-ult-brand font-mono">{total.toLocaleString()} تومان</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isLoading}
                className="w-full mt-4 py-3 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {isLoading ? 'در حال پردازش...' : 'تسویه حساب'}
              </button>

              <Link
                href="/shop"
                className="block text-center text-sm text-ult-text-muted hover:text-ult-brand mt-3 transition"
              >
                ادامه خرید
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}