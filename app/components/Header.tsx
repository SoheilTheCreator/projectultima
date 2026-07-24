'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ShoppingCart, User, Search } from 'lucide-react';
import navData from '@/app/data/nav.json';

interface NavLink {
  id: number;
  label: string;
  href: string;
}

interface HeaderProps {
  brandName?: string;
  logoUrl?: string | null;
}

export default function Header({ brandName = 'فروشگاه', logoUrl }: HeaderProps) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const links: NavLink[] = navData.links;

  return (
    <header className="sticky top-0 z-50 w-full border-b backdrop-blur-md bg-opacity-80"
      style={{
        backgroundColor: 'var(--ult-header-bg, #0a0a0f)',
        borderColor: 'var(--ult-border-light, rgba(255,255,255,0.08))',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Desktop */}
        <div className="hidden md:grid md:grid-cols-[1fr_5fr_2fr_2fr] md:items-center md:h-16 md:gap-4">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2">
            {logoUrl ? (
              <img src={logoUrl} alt={brandName} className="h-8 w-auto" />
            ) : (
              <Link href="/" className="text-xl font-bold tracking-tight"
                style={{ color: 'var(--ult-text-primary, #ffffff)' }}
              >
                {brandName}
              </Link>
            )}
          </div>

          {/* Nav */}
          <nav className="flex items-center justify-start gap-6">
            {links.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'text-ult-primary'
                    : 'text-ult-text-secondary hover:text-ult-text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Shop / Cart */}
          <div className="flex items-center justify-end gap-4">
            <button className="p-2 rounded-full transition hover:bg-white/5"
              style={{ color: 'var(--ult-text-secondary)' }}
            >
              <Search className="h-5 w-5" />
            </button>
            <Link href="/shop/cart" className="relative p-2 rounded-full transition hover:bg-white/5"
              style={{ color: 'var(--ult-text-secondary)' }}
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                style={{
                  backgroundColor: 'var(--ult-primary, #f43f5e)',
                  color: '#ffffff',
                }}
              >
                ۰
              </span>
            </Link>
          </div>

          {/* Login / Signup */}
          <div className="flex items-center justify-end gap-3">
            <Link href="/login" className="text-sm font-medium transition hover:text-ult-primary"
              style={{ color: 'var(--ult-text-secondary)' }}
            >
              ورود
            </Link>
            <Link href="/signup" className="rounded-full px-4 py-2 text-sm font-semibold transition hover:opacity-80"
              style={{
                backgroundColor: 'var(--ult-primary, #f43f5e)',
                color: '#ffffff',
              }}
            >
              ثبت‌نام
            </Link>
          </div>
        </div>

        {/* Mobile */}
        <div className="flex md:hidden items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold tracking-tight"
            style={{ color: 'var(--ult-text-primary, #ffffff)' }}
          >
            {brandName}
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/shop/cart" className="relative p-2 rounded-full transition hover:bg-white/5"
              style={{ color: 'var(--ult-text-secondary)' }}
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                style={{
                  backgroundColor: 'var(--ult-primary, #f43f5e)',
                  color: '#ffffff',
                }}
              >
                ۰
              </span>
            </Link>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-full transition hover:bg-white/5"
              style={{ color: 'var(--ult-text-secondary)' }}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out md:hidden ${
            isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
          style={{
            borderTop: '1px solid var(--ult-border-light, rgba(255,255,255,0.06))',
            backgroundColor: 'var(--ult-header-bg, #0a0a0f)',
          }}
        >
          <nav className="flex flex-col gap-2 px-2 py-4">
            {links.map((link) => (
              <Link
                key={link.id}
                href={link.href}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition ${
                  pathname === link.href
                    ? 'bg-ult-primary/10 text-ult-primary'
                    : 'text-ult-text-secondary hover:bg-white/5 hover:text-ult-text-primary'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-3 mt-2 pt-3 border-t border-white/10">
              <Link href="/login" className="text-sm font-medium text-ult-text-secondary hover:text-ult-text-primary transition">
                ورود
              </Link>
              <Link href="/signup" className="rounded-full px-4 py-2 text-sm font-semibold transition hover:opacity-80"
                style={{
                  backgroundColor: 'var(--ult-primary, #f43f5e)',
                  color: '#ffffff',
                }}
              >
                ثبت‌نام
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}