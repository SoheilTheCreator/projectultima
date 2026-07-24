'use client';

import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import DashboardNav from './nav';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { config } from '@/lib/config';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { isLoggedIn, isHydrated, isThemeApplied } = useAuth();

  useEffect(() => {
    if (!isHydrated) return;

    if (!isLoggedIn) {
      window.location.href = config.LOGIN_PATH;
    }
  }, [isLoggedIn, isHydrated]);

  // Prevent loading flash and hold rendering until the context maps database keys 
  if (!isHydrated || !isLoggedIn || !isThemeApplied) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#ffffff] text-[#000000]">
        <div className="text-lg font-medium">در حال بررسی و بارگذاری تم...</div>
      </div>
    );
  }

  return (
    <div 
      dir="rtl" 
      className="min-h-screen transition-colors duration-150"
      style={{
        backgroundColor: 'var(--ult-background, #ffffff)',
        color: 'var(--ult-text-primary, #000000)'
      }}
    >
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-0 lg:p-4">
        {/* سایدبار دسکتاپ */}
        <aside className="hidden w-[320px] shrink-0 lg:block">
          <div 
            className="sticky top-4 h-[calc(100vh-2rem)] rounded-[2rem] border p-4 shadow-sm transition-all"
            style={{
              borderColor: 'var(--ult-border-light, #e2e8f0)',
              backgroundColor: 'var(--ult-card-bg, #ffffff)'
            }}
          >
            <DashboardNav /> 
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          {/* هدر موبایل */}
          <header 
            className="border-b px-4 py-4 lg:hidden"
            style={{
              borderColor: 'var(--ult-border-light, #e2e8f0)',
              backgroundColor: 'var(--ult-header-bg, #ffffff)'
            }}
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm transition"
                style={{
                  borderColor: 'var(--ult-border-light, #e2e8f0)',
                  backgroundColor: 'var(--ult-card-bg, #ffffff)',
                  color: 'var(--ult-text-secondary, #1e293b)'
                }}
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                منو
              </button>

              <div className="text-right">
                <p 
                  className="text-xs uppercase tracking-[0.22em]"
                  style={{ color: 'var(--ult-text-muted, #64748b)' }}
                >
                  داشبورد
                </p>
              </div>
            </div>
          </header>

          {/* منوی کشویی موبایل */}
          {open && (
            <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setOpen(false)}>
              <div
                className="absolute right-0 top-0 h-full w-[85%] max-w-sm border-l p-4 shadow-2xl transition-all"
                onClick={(e) => e.stopPropagation()}
                style={{
                  borderColor: 'var(--ult-border-light, #e2e8f0)',
                  backgroundColor: 'var(--ult-card-bg, #ffffff)'
                }}
              >
                <DashboardNav mobile onClose={() => setOpen(false)} />
              </div>
            </div>
          )}

          {/* محتوای اصلی صفحات داخلی */}
          <main className="flex-1 p-4 lg:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}