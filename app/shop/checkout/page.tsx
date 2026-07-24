'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Shield, Truck, CreditCard } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { apiUrl } from '@/lib/config';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullname: '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
    payment_method: 'cod',
    notes: '',
  });

  const subtotal = getSubtotal();
  const shipping = subtotal > 500000 ? 0 : 50000;
  const total = subtotal + shipping;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('سبد خرید خالی است');
      return;
    }
    setLoading(true);

    const orderData = {
      client_id: 1, // change to dynamic if multi-tenant
      customer_name: formData.fullname,
      customer_phone: formData.phone,
      customer_address: formData.address,
      customer_city: formData.city,
      customer_postal_code: formData.postal_code,
      payment_method: formData.payment_method,
      notes: formData.notes,
      items: items.map(item => ({
        product_xid: item.product_xid,
        product_name: item.product_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total: item.total,
        unit: item.unit,
      })),
      subtotal: subtotal,
      shipping_cost: shipping,
      total: total,
    };

    try {
      const url = apiUrl('/shop/checkout.php');
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });
      const result = await response.json();
      if (result.status === 'success') {
        clearCart();
        router.push(`/shop/order-confirmation?order=${result.data.order_number}`);
      } else {
        alert('خطا در ثبت سفارش: ' + (result.message || ''));
      }
    } catch (err) {
      console.error(err);
      alert('خطای شبکه');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-ult-bg p-4 sm:p-6 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-ult-card rounded-2xl border border-ult-border p-8 shadow-xl">
            <h2 className="text-xl font-bold text-ult-text-primary mb-2">سبد خرید خالی است</h2>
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
        <div className="mb-6">
          <Link href="/shop/cart" className="text-sm text-ult-text-muted hover:text-ult-brand transition flex items-center gap-1">
            <ArrowRight className="w-4 h-4" />
            بازگشت به سبد خرید
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-ult-text-primary mb-6">تسویه حساب</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-ult-card rounded-2xl border border-ult-border p-6">
                <h3 className="text-lg font-bold text-ult-text-secondary mb-4">اطلاعات ارسال</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-ult-text-secondary text-sm font-bold mb-1">نام کامل</label>
                    <input
                      type="text"
                      name="fullname"
                      value={formData.fullname}
                      onChange={handleChange}
                      required
                      className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      placeholder="نام و نام خانوادگی"
                    />
                  </div>
                  <div>
                    <label className="block text-ult-text-secondary text-sm font-bold mb-1">شماره تلفن</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      placeholder="0912..."
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">آدرس</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    rows={2}
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="آدرس کامل"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-ult-text-secondary text-sm font-bold mb-1">شهر</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      placeholder="شهر"
                    />
                  </div>
                  <div>
                    <label className="block text-ult-text-secondary text-sm font-bold mb-1">کد پستی</label>
                    <input
                      type="text"
                      name="postal_code"
                      value={formData.postal_code}
                      onChange={handleChange}
                      className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      placeholder="کد پستی"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-ult-card rounded-2xl border border-ult-border p-6">
                <h3 className="text-lg font-bold text-ult-text-secondary mb-4">روش پرداخت</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-ult-border hover:border-ult-brand transition">
                    <input
                      type="radio"
                      name="payment_method"
                      value="cod"
                      checked={formData.payment_method === 'cod'}
                      onChange={handleChange}
                      className="accent-ult-brand w-4 h-4"
                    />
                    <div className="flex-1 flex justify-between items-center">
                      <span className="text-sm font-medium">پرداخت در محل (نقدی)</span>
                      <span className="text-xs text-ult-text-muted">بدون کارمزد</span>
                    </div>
                    <Truck className="w-5 h-5 text-ult-text-muted" />
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-ult-border hover:border-ult-brand transition">
                    <input
                      type="radio"
                      name="payment_method"
                      value="card"
                      checked={formData.payment_method === 'card'}
                      onChange={handleChange}
                      className="accent-ult-brand w-4 h-4"
                    />
                    <div className="flex-1 flex justify-between items-center">
                      <span className="text-sm font-medium">پرداخت آنلاین (کارت)</span>
                      <span className="text-xs text-ult-text-muted">درگاه پرداخت</span>
                    </div>
                    <CreditCard className="w-5 h-5 text-ult-text-muted" />
                  </label>
                </div>
              </div>

              <div className="bg-ult-card rounded-2xl border border-ult-border p-6">
                <h3 className="text-lg font-bold text-ult-text-secondary mb-4">یادداشت (اختیاری)</h3>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                  placeholder="یادداشت برای ارسال..."
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {loading ? 'در حال ثبت...' : 'ثبت سفارش'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-ult-card rounded-2xl border border-ult-border p-6 shadow-xl sticky top-24">
              <h3 className="text-lg font-bold text-ult-text-primary mb-4">خلاصه سفارش</h3>
              <div className="space-y-2 text-sm max-h-60 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-ult-text-muted">
                    <span>{item.product_name} × {item.quantity}</span>
                    <span>{item.total.toLocaleString()} تومان</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-ult-border/50 my-3 pt-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-ult-text-muted">جمع کالاها</span>
                  <span>{subtotal.toLocaleString()} تومان</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ult-text-muted">هزینه ارسال</span>
                  <span>{shipping === 0 ? 'رایگان' : `${shipping.toLocaleString()} تومان`}</span>
                </div>
                <div className="border-t border-ult-border/50 pt-2 flex justify-between font-bold">
                  <span>مجموع</span>
                  <span className="text-ult-brand">{total.toLocaleString()} تومان</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 mt-3 text-xs text-ult-text-muted">
                <Shield className="w-4 h-4" />
                <span>اطلاعات شما محفوظ است</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}