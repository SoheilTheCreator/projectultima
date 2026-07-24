'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PageRenderer } from '../components/PageRenderer';
import { fetchPageConfig } from '@/lib/pageConfig';

export default function HomePage() {
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPageConfig('home')
      .then((data) => {
        setConfig(data);
        setLoading(false);

        // Apply theme to CSS variables
        if (data.theme) {
          const root = document.documentElement;
          Object.entries(data.theme).forEach(([key, value]) => {
            root.style.setProperty(`--ult-${key}`, value as string);
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load page config:', err);
        setError('خطا در دریافت تنظیمات صفحه');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg" style={{ color: 'var(--ult-text-secondary)' }}>
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-full px-6 py-2 text-sm font-medium transition hover:opacity-80"
            style={{
              backgroundColor: 'var(--ult-primary)',
              color: '#ffffff',
            }}
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  if (!config || !config.components || config.components.length === 0) {
    return (
  <div className="flex min-h-screen items-center justify-center">
    <div className="text-center" style={{ color: 'var(--ult-text-secondary)' }}>
      <p className="text-lg">هیچ کامپوننتی برای نمایش وجود ندارد.</p>
      <Link
        href="/setup"
        className="inline-block mt-4 px-6 py-2.5 rounded-full text-sm font-semibold transition hover:opacity-80"
        style={{
          backgroundColor: 'var(--ult-primary)',
          color: '#ffffff',
        }}
      >
        رفتن به راه‌اندازی
      </Link>
    </div>
  </div>
);
  }

  return (
    <main>
      <PageRenderer components={config.components} />
    </main>
  );
}