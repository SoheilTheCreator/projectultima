// app/shop/comps/Footer.tsx (or wherever you placed it)
'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Package, Grid, Search,Send } from 'lucide-react';

// Temporary config – will be replaced with shop.json later
const FOOTER_LINKS = {
  quick_links: [
    { label: 'خانه', href: '/' },
    { label: 'محصولات', href: '/shop' },
    { label: 'درباره ما', href: '/about' },
    { label: 'تماس با ما', href: '/contact' },
  ],
  support: [
    { label: 'پشتیبانی', href: '/support' },
    { label: 'حریم خصوصی', href: '/privacy' },
    { label: 'شرایط استفاده', href: '/terms' },
    { label: 'بازگشت کالا', href: '/returns' },
  ],
  socials: [
    { platform: 'instagram', icon: Send, url: '#' },
    { platform: 'telegram', icon: Send, url: '#' },
    { platform: 'youtube', icon: Send, url: '#' },
    { platform: 'twitter', icon: Send, url: '#' },
  ],
};

interface FooterProps {
  clientName?: string;
}

export default function Footer({ clientName = 'Ultima Shop' }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-ult-card border-t border-ult-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-lg font-bold text-ult-brand mb-4">{clientName}</h3>
            <p className="text-sm text-ult-text-secondary leading-relaxed">
              فروشگاهی مدرن با بهترین محصولات و قیمت‌های رقابتی.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-ult-text-secondary mb-3">دسترسی سریع</h4>
            <ul className="space-y-2">
              {FOOTER_LINKS.quick_links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-ult-text-muted hover:text-ult-brand transition"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-bold text-ult-text-secondary mb-3">پشتیبانی</h4>
            <ul className="space-y-2">
              {FOOTER_LINKS.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-ult-text-muted hover:text-ult-brand transition"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer Action Buttons (Cart, Orders, Categories, Search) */}
          <div>
            <h4 className="text-sm font-bold text-ult-text-secondary mb-3">دسترسی سریع</h4>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/shop/cart"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-ult-border hover:border-ult-brand transition text-sm text-ult-text-secondary hover:text-ult-text-primary"
              >
                <ShoppingCart className="w-4 h-4" />
                سبد خرید
              </Link>
              <Link
                href="/user/orders"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-ult-border hover:border-ult-brand transition text-sm text-ult-text-secondary hover:text-ult-text-primary"
              >
                <Package className="w-4 h-4" />
                سفارشات
              </Link>
              <Link
                href="/shop/categories"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-ult-border hover:border-ult-brand transition text-sm text-ult-text-secondary hover:text-ult-text-primary"
              >
                <Grid className="w-4 h-4" />
                دسته‌بندی‌ها
              </Link>
              <Link
                href="/shop/search"
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-ult-border hover:border-ult-brand transition text-sm text-ult-text-secondary hover:text-ult-text-primary"
              >
                <Search className="w-4 h-4" />
                جستجو
              </Link>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-ult-border/50 my-8" />

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-ult-text-muted">
            © {currentYear} {clientName}. تمامی حقوق محفوظ است.
          </p>

          {/* Socials */}
          <div className="flex items-center gap-3">
            {FOOTER_LINKS.socials.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg border border-ult-border hover:border-ult-brand transition text-ult-text-muted hover:text-ult-brand"
                  aria-label={social.platform}
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}