'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import { useAuth, type ThemeConfig } from '../../../context/AuthContext'; // 👈 import type
import { useRouter } from 'next/navigation';
import themesData from '../../../data/theme.json'; // 👈 import JSON

// 👇 assert the imported JSON shape
const THEMES = themesData as Record<string, ThemeConfig>;
type ThemeKey = keyof typeof THEMES;

// ---------- Field labels (Persian) ----------
const FIELD_LABELS: Record<string, string> = {
  background: 'رنگ پس‌زمینه',
  headerBg: 'رنگ هدر',
  cardBg: 'رنگ کارت‌ها',
  border: 'رنگ حاشیه',
  borderLight: 'رنگ حاشیه (روشن)',
  textPrimary: 'رنگ متن اصلی',
  textSecondary: 'رنگ متن ثانویه',
  textMuted: 'رنگ متن کم‌رنگ',
  primary: 'رنگ اصلی',
  primaryLight: 'رنگ اصلی (روشن)',
  primaryDark: 'رنگ اصلی (تاریک)',
  primaryBg: 'پس‌زمینه اصلی',
  primaryBgHover: 'پس‌زمینه اصلی (هاور)',
  success: 'رنگ موفقیت',
  successBg: 'پس‌زمینه موفقیت',
  warning: 'رنگ هشدار',
  warningBg: 'پس‌زمینه هشدار',
  error: 'رنگ خطا',
  errorBg: 'پس‌زمینه خطا',
  font: 'فونت',
  fontHeading: 'فونت تیتر',
  radius: 'انحنا',
};

// ---------- Random theme generator ----------
const generateRandomTheme = (): ThemeConfig => {
  const hue = Math.floor(Math.random() * 360);
  const primary = `hsl(${hue}, 70%, 50%)`;
  const primaryLight = `hsl(${hue}, 80%, 70%)`;
  const primaryDark = `hsl(${hue}, 70%, 30%)`;
  const primaryBg = `hsla(${hue}, 70%, 50%, 0.12)`;
  const primaryBgHover = `hsla(${hue}, 70%, 50%, 0.22)`;
  
  const isDark = Math.random() > 0.5;
  const background = isDark ? `hsl(${hue}, 20%, 8%)` : `hsl(${hue}, 20%, 96%)`;
  const headerBg = isDark ? `hsl(${hue}, 20%, 12%)` : `hsl(${hue}, 20%, 90%)`;
  const cardBg = isDark ? `hsl(${hue}, 20%, 14%)` : `hsl(${hue}, 20%, 98%)`;
  const textPrimary = isDark ? '#f0fdfa' : '#0f172a';
  const textSecondary = isDark ? '#cbd5e1' : '#334155';
  const textMuted = isDark ? '#94a3b8' : '#64748b';
  const border = isDark ? `hsla(${hue}, 50%, 40%, 0.25)` : `hsla(${hue}, 50%, 60%, 0.3)`;
  const borderLight = isDark ? `hsla(${hue}, 50%, 40%, 0.12)` : `hsla(${hue}, 50%, 60%, 0.15)`;
  
  const success = '#34d399';
  const successBg = isDark ? 'rgba(52,211,153,0.1)' : 'rgba(52,211,153,0.08)';
  const warning = '#fbbf24';
  const warningBg = isDark ? 'rgba(251,191,36,0.1)' : 'rgba(251,191,36,0.08)';
  const error = '#f87171';
  const errorBg = isDark ? 'rgba(248,113,113,0.1)' : 'rgba(248,113,113,0.08)';
  
  const font = 'Yekan';
  const fontHeading = 'B_Titr';
  const radius = '0.5rem';
  const name = `Random ${new Date().toLocaleTimeString()}`;

  return {
    font,
    name,
    error,
    border,
    cardBg,
    radius,
    errorBg,
    primary,
    success,
    warning,
    headerBg,
    primaryBg,
    successBg,
    textMuted,
    warningBg,
    background,
    borderLight,
    fontHeading,
    primaryDark,
    textPrimary,
    primaryLight,
    textSecondary,
    primaryBgHover,
  };
};

export default function ThemeSettingsPage() {
  const { user, updateUser, isHydrated } = useAuth();
  const router = useRouter();

  const [isCustomMode, setIsCustomMode] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<ThemeKey>('Emerald Tide');
  const [customTheme, setCustomTheme] = useState<ThemeConfig>(THEMES['Emerald Tide']);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load current theme
  useEffect(() => {
    if (user?.theme?.name) {
      const found = Object.keys(THEMES).find(
        key => THEMES[key as ThemeKey].name === user.theme?.name
      );
      if (found) {
        setSelectedTheme(found as ThemeKey);
        setIsCustomMode(false);
      } else {
        setIsCustomMode(true);
        setCustomTheme(user.theme as ThemeConfig);
      }
    }
  }, [user]);

  // ---------- Preview functions ----------
  const applyThemeToRoot = (theme: ThemeConfig) => {
    const root = document.documentElement;
    const t = theme;
    root.style.setProperty('--ult-background', t.background || '#140a0a');
    root.style.setProperty('--ult-header-bg', t.headerBg || '#180d0d');
    root.style.setProperty('--ult-card-bg', t.cardBg || '#1f0f0f');
    root.style.setProperty('--ult-border', t.border || 'rgba(190, 18, 60, 0.3)');
    root.style.setProperty('--ult-border-light', t.borderLight || 'rgba(190, 18, 60, 0.2)');
    root.style.setProperty('--ult-text-primary', t.textPrimary || '#ffffff');
    root.style.setProperty('--text-primary', t.textPrimary || '#ffffff');
    root.style.setProperty('--ult-text-secondary', t.textSecondary || '#cbd5e1');
    root.style.setProperty('--ult-text-muted', t.textMuted || '#94a3b8');
    root.style.setProperty('--ult-primary', t.primary || '#f43f5e');
    root.style.setProperty('--ult-primary-light', t.primaryLight || '#fb7185');
    root.style.setProperty('--ult-primary-dark', t.primaryDark || '#e11d48');
    root.style.setProperty('--ult-primary-bg', t.primaryBg || 'rgba(244, 63, 94, 0.15)');
    root.style.setProperty('--ult-primary-bg-hover', t.primaryBgHover || 'rgba(244, 63, 94, 0.25)');
    root.style.setProperty('--ult-success', t.success || '#34d399');
    root.style.setProperty('--ult-success-bg', t.successBg || 'rgba(52, 211, 153, 0.15)');
    root.style.setProperty('--ult-warning', t.warning || '#fbbf24');
    root.style.setProperty('--ult-warning-bg', t.warningBg || 'rgba(251, 191, 36, 0.15)');
    root.style.setProperty('--ult-error', t.error || '#f87171');
    root.style.setProperty('--ult-error-bg', t.errorBg || 'rgba(248, 113, 113, 0.15)');
  };

  const previewPreset = (key: ThemeKey) => {
    setSelectedTheme(key);
    setIsCustomMode(false);
    applyThemeToRoot(THEMES[key]);
  };

  const previewCustom = () => {
    applyThemeToRoot(customTheme);
  };

  const updateCustomField = (field: string, value: string) => {
    setCustomTheme((prev: ThemeConfig) => ({ ...prev, [field]: value }));
  };

  const randomizeTheme = () => {
    const randomTheme = generateRandomTheme();
    setCustomTheme(randomTheme);
    applyThemeToRoot(randomTheme);
  };

  // ---------- Save ----------
  const saveTheme = async () => {
    if (!user) {
      setMessage({ type: 'error', text: 'لطفاً وارد شوید.' });
      return;
    }
    if (!user.XID) {
      setMessage({ type: 'error', text: 'شناسه کاربر در سیستم یافت نشد.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const theme = isCustomMode ? customTheme : THEMES[selectedTheme];
      const response = await axios.post(apiUrl('/system/update_theme.php'), {
        adminId: user.XID,
        theme: theme,
      });
      if (response.data.status === 'success') {
        updateUser({ theme });
        setMessage({ type: 'success', text: 'تم با موفقیت ذخیره شد.' });
        setTimeout(() => router.refresh(), 500);
      } else {
        setMessage({ type: 'error', text: response.data.message || 'خطا در ذخیره تم.' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setSaving(false);
    }
  };

  const resetCustom = () => {
    setCustomTheme(THEMES['Emerald Tide']);
    applyThemeToRoot(THEMES['Emerald Tide']);
  };

  const toggleCustomMode = () => {
    setIsCustomMode(!isCustomMode);
    if (!isCustomMode) {
      previewCustom();
    } else {
      previewPreset(selectedTheme);
    }
  };

  if (!isHydrated) return <div className="p-8 text-center text-ult-brand">در حال بارگذاری...</div>;

  return (
    <div dir="rtl" className="max-w-4xl mx-auto p-4 sm:p-6 bg-ult-card rounded-2xl border border-ult-border shadow-xl">
      <h2 className="text-xl font-bold text-ult-brand mb-6">تنظیمات تم</h2>

      {message && (
        <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
          {message.text}
        </div>
      )}

      <div className="flex flex-wrap gap-4 mb-6 bg-ult-bg/30 p-3 rounded-xl border border-ult-border/50">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="mode"
            checked={!isCustomMode}
            onChange={toggleCustomMode}
            className="accent-ult-brand"
          />
          <span className="text-sm">انتخاب از تم‌های آماده</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="mode"
            checked={isCustomMode}
            onChange={toggleCustomMode}
            className="accent-ult-brand"
          />
          <span className="text-sm">تنظیم دستی (سفارشی)</span>
        </label>
      </div>

      <div className="space-y-6">
        {!isCustomMode ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(THEMES).map(([key, theme]) => (
              <div
                key={key}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedTheme === key
                    ? 'border-ult-brand bg-ult-primary-bg'
                    : 'border-ult-border hover:border-ult-brand/50'
                }`}
                onClick={() => previewPreset(key as ThemeKey)}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-8 h-8 rounded-full border"
                    style={{ backgroundColor: theme.primary }}
                  />
                  <div>
                    <h3 className="font-bold text-sm">{theme.name}</h3>
                    <div className="text-xs text-ult-text-muted">
                      {theme.background} • {theme.primary}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1 flex-wrap">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px]"
                    style={{ backgroundColor: theme.primary, color: '#fff' }}
                  >
                    {theme.primary}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px]"
                    style={{ backgroundColor: theme.success, color: '#000' }}
                  >
                    موفق
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px]"
                    style={{ backgroundColor: theme.warning, color: '#000' }}
                  >
                    هشدار
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px]"
                    style={{ backgroundColor: theme.error, color: '#fff' }}
                  >
                    خطا
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold text-ult-text-secondary">تم سفارشی</h3>
              <div className="flex gap-2">
                <button
                  onClick={randomizeTheme}
                  className="text-sm bg-ult-brand/20 text-ult-brand px-3 py-1 rounded-lg hover:bg-ult-brand/30 transition"
                >
                  🎲 تصادفی
                </button>
                <button
                  onClick={resetCustom}
                  className="text-xs text-ult-brand hover:underline"
                >
                  بازنشانی
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.keys(customTheme).map((field) => {
                const value = customTheme[field as keyof ThemeConfig];
                const isColor = typeof value === 'string' && (value.startsWith('#') || value.startsWith('rgba') || value.startsWith('hsl'));
                return (
                  <div key={field}>
                    <label className="block text-ult-text-secondary text-xs mb-1">
                      {FIELD_LABELS[field] || field}
                    </label>
                    {isColor ? (
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={value.startsWith('#') ? value : '#14b8a6'}
                          onChange={(e) => updateCustomField(field, e.target.value)}
                          className="w-10 h-10 p-1 rounded-lg border border-ult-border bg-ult-bg"
                        />
                        <input
                          type="text"
                          value={value}
                          onChange={(e) => updateCustomField(field, e.target.value)}
                          className="flex-1 p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                          placeholder="#hex or rgba() or hsl()"
                        />
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => updateCustomField(field, e.target.value)}
                        className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <button
              onClick={previewCustom}
              className="mt-2 text-sm text-ult-brand hover:underline"
            >
              پیش‌نمایش تم سفارشی
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-4 border-t border-ult-border">
          <button
            onClick={saveTheme}
            disabled={saving}
            className="px-6 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره تم'}
          </button>
          <button
            onClick={() => router.refresh()}
            className="px-6 py-2 bg-ult-border text-ult-text-secondary font-bold rounded-lg hover:bg-ult-border/60 transition"
          >
            بازنشانی پیش‌نمایش
          </button>
        </div>
      </div>
    </div>
  );
}