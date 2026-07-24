'use client';

import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoggedIn, isHydrated, isThemeApplied } = useAuth();

  useEffect(() => {
    if (!isHydrated) return;

    if (!isLoggedIn) {
      window.location.href = '/login';
    }
  }, [isLoggedIn, isHydrated]);

  // Wait cleanly until auth hydration checks settle and theme flags flip true
  if (!isHydrated || !isLoggedIn || !isThemeApplied) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#140a0a] text-white">
        <div className="text-lg">در حال بارگذاری تنظیمات سیستم...</div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[var(--ult-background)] text-[var(--ult-text-primary)] p-4">
      {children}
    </div>
  );
}