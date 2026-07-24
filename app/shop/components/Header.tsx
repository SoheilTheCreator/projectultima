'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, User, Menu, X } from 'lucide-react';
import { usePathname } from 'next/navigation';

interface ShopHeaderProps {
  brandName?: string;
  logoUrl?: string | null;
}

export default function ShopHeader({ brandName = 'فروشگاه', logoUrl }: ShopHeaderProps) {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Mock shop config – later replace with client_settings
  const SHOP_CONFIG = {
    header: {
      nav_links: [
        { label: 'خانه', href: '/' },
        { label: 'محصولات', href: '/shop' },
        { label: 'درباره ما', href: '/about' },
        { label: 'تماس با ما', href: '/contact' },
      ],
    },
  };

  return (
    <header className="sticky top-0 z-40 bg-ult-card border-b border-ult-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2">
            {logoUrl ? (
              <img src={logoUrl} alt={brandName} className="h-8 w-auto" />
            ) : (
              <Link href="/" className="text-xl font-bold text-ult-brand">
                {brandName}
              </Link>
            )}
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {SHOP_CONFIG.header.nav_links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'text-ult-brand'
                    : 'text-ult-text-muted hover:text-ult-text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <Link href="/shop/cart" className="relative p-2 rounded-lg hover:bg-ult-bg transition">
              <ShoppingCart className="w-5 h-5 text-ult-text-secondary" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-ult-brand text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {isLoggedIn ? (
              <Link href="/user/profile" className="p-2 rounded-lg hover:bg-ult-bg transition">
                <User className="w-5 h-5 text-ult-text-secondary" />
              </Link>
            ) : (
              <Link
                href="/user/login"
                className="text-sm font-medium text-ult-text-muted hover:text-ult-text-primary transition"
              >
                ورود / ثبت‌نام
              </Link>
            )}

            <button
              className="md:hidden p-2 rounded-lg hover:bg-ult-bg transition"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-ult-border">
            <nav className="flex flex-col gap-3">
              {SHOP_CONFIG.header.nav_links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? 'text-ult-brand'
                      : 'text-ult-text-muted hover:text-ult-text-primary'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}