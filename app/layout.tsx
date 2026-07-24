// app/layout.tsx
'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from "./context/AuthContext";
import Header from './components/Header';
import ShopHeader from './shop/components/Header';
import Footer from './components/Footer';
import { defaultFrontTheme, applyFrontTheme } from './theme/frontTheme';
import { fetchPageConfig } from '@/lib/pageConfig';
import "./globals.css";

import LineWaves from "@/app/reactBits/LineWaves";
import Aurora from "@/app/reactBits/SoftAurora";
import Iridescence from "@/app/reactBits/Iridescence";

interface LayoutProps {
  children: ReactNode;
  bgType?: 1 | 2 | 3;
}

function ThemeManager({ children, bgType }: LayoutProps) {
  const { user, isHydrated } = useAuth();
  const [branding, setBranding] = useState<{
    brandName: string;
    logoUrl: string | null;
  }>({
    brandName: 'فروشگاه',
    logoUrl: null,
  });
  const [loadingBranding, setLoadingBranding] = useState(true);
  const pathname = usePathname();

  // Apply user or default theme
  useEffect(() => {
    if (isHydrated && user?.theme) {
      // AuthContext applies user theme automatically – do nothing.
      return;
    }
    if (isHydrated) {
      applyFrontTheme(defaultFrontTheme);
    }
  }, [isHydrated, user]);

  // Fetch branding once
  useEffect(() => {
    const loadBranding = async () => {
      try {
        const config = await fetchPageConfig('home');
        if (config.branding) {
          setBranding({
            brandName: config.branding.brandName || 'فروشگاه',
            logoUrl: config.branding.logoUrl || null,
          });
        }
      } catch (error) {
        console.error('Failed to load branding:', error);
        // Keep defaults
      } finally {
        setLoadingBranding(false);
      }
    };
    loadBranding();
  }, []);

  const renderBackground = () => {
    switch (bgType) {
      case 2: return <Aurora />;
      case 3: return <Iridescence />;
      default: return (
        <LineWaves
          speed={0.3}
          innerLineCount={32}
          outerLineCount={36}
          warpIntensity={1}
          rotation={-45}
          edgeFadeWidth={0}
          colorCycleSpeed={1}
          brightness={0.2}
          color1="#6366f1"
          color2="#8b5cf6"
          color3="#a855f7"
          enableMouseInteraction
          mouseInfluence={2}
        />
      );
    }
  };

  const isShop = pathname?.startsWith('/shop');
  const isDashboard = pathname?.startsWith('/dashboard');
  const showHeader = !isDashboard; // ✅ Hide header on dashboard

  // Simple loader while branding loads
  if (loadingBranding) {
    return (
      <div className="relative flex min-h-screen flex-col h-full w-full">
        <div className="fixed inset-0 -z-10 h-full w-full">{renderBackground()}</div>
        <div className="sticky top-0 z-50 w-full border-b backdrop-blur-md bg-opacity-80" style={{ backgroundColor: 'var(--ult-header-bg, #0a0a0f)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-16 justify-between">
              <div className="h-6 w-24 bg-white/10 rounded animate-pulse" />
              <div className="flex gap-2">
                <div className="h-8 w-8 bg-white/10 rounded-full animate-pulse" />
                <div className="h-8 w-8 bg-white/10 rounded-full animate-pulse" />
              </div>
            </div>
          </div>
        </div>
        <div className="relative z-10 flex-1">{children}</div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col h-full w-full">
      <div className="fixed inset-0 -z-10 h-full w-full">{renderBackground()}</div>

      {showHeader && (
        isShop ? (
          <ShopHeader brandName={branding.brandName} logoUrl={branding.logoUrl} />
        ) : (
          <Header brandName={branding.brandName} logoUrl={branding.logoUrl} />
        )
      )}

      <div className="relative z-10 flex-1">{children}</div>
      <Footer />
    </div>
  );
}

export default function RootLayout({ children, bgType = 3 }: LayoutProps) {
  useEffect(() => {
    document.title = "فروشگاه آنلاین";
  }, []);

  return (
    <html lang="fa" dir="rtl" className="h-full">
      <body
        className="h-full m-0 p-0"
        style={{
          backgroundColor: 'var(--ult-background, #140a0a)',
          color: 'var(--ult-text-primary, #ffffff)',
        }}
      >
        <AuthProvider>
          <ThemeManager bgType={bgType}>{children}</ThemeManager>
        </AuthProvider>
      </body>
    </html>
  );
}