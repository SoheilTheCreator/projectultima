'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload } from 'lucide-react';
import { apiUrl } from '@/lib/config';
import themesData from '@/app/data/theme.json';

// Get theme keys and convert to array
const THEME_KEYS = Object.keys(themesData) as Array<keyof typeof themesData>;
type TemplateKey = keyof typeof themesData;

interface StepBrandProps {
  username: string;
  fullname: string;
  brandName: string;
  logoUrl: string;
  faviconUrl: string;
  template: TemplateKey;
  onChange: (field: string, value: string) => void;
  onNext: () => void;
  onPrev: () => void;
  loading: boolean;
  error: string | null;
}

export function StepBrand({
  username,
  fullname,
  brandName,
  logoUrl,
  faviconUrl,
  template,
  onChange,
  onNext,
  onPrev,
  loading,
  error,
}: StepBrandProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ===== Live theme preview =====
  useEffect(() => {
    const theme = themesData[template];
    if (!theme) return;
    const root = document.documentElement;
    root.style.setProperty('--ult-primary', theme.primary);
    root.style.setProperty('--ult-primary-light', theme.primaryLight);
    root.style.setProperty('--ult-primary-dark', theme.primaryDark);
    root.style.setProperty('--ult-primary-bg', theme.primaryBg);
    root.style.setProperty('--ult-primary-bg-hover', theme.primaryBgHover);
    root.style.setProperty('--ult-background', theme.background);
    root.style.setProperty('--ult-header-bg', theme.headerBg);
    root.style.setProperty('--ult-card-bg', theme.cardBg);
    root.style.setProperty('--ult-border', theme.border);
    root.style.setProperty('--ult-border-light', theme.borderLight);
    root.style.setProperty('--ult-text-primary', theme.textPrimary);
    root.style.setProperty('--ult-text-secondary', theme.textSecondary);
    root.style.setProperty('--ult-text-muted', theme.textMuted);
    root.style.setProperty('--ult-success', theme.success);
    root.style.setProperty('--ult-success-bg', theme.successBg);
    root.style.setProperty('--ult-warning', theme.warning);
    root.style.setProperty('--ult-warning-bg', theme.warningBg);
    root.style.setProperty('--ult-error', theme.error);
    root.style.setProperty('--ult-error-bg', theme.errorBg);
    root.style.setProperty('--ult-radius', theme.radius);
  }, [template]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setUploadError('فرمت تصویر پشتیبانی نمی‌شود.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('حجم تصویر نباید بیشتر از ۵ مگابایت باشد.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subdir', 'logos');

      const res = await fetch(apiUrl('/upload.php'), {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.status === 'success') {
        onChange('logoUrl', data.url);
      } else {
        setUploadError(data.message || 'خطا در آپلود');
      }
    } catch (err) {
      setUploadError('خطای شبکه. دوباره تلاش کنید.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUseLogoAsFavicon = (checked: boolean) => {
    if (checked && logoUrl) {
      onChange('faviconUrl', logoUrl);
    } else if (!checked) {
      onChange('faviconUrl', '');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      onChange('error', 'نام کاربری الزامی است');
      return;
    }
    onNext();
  };

  const currentTheme = themesData[template];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Username */}
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          نام کاربری <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => onChange('username', e.target.value)}
          placeholder="یک نام کاربری یکتا انتخاب کنید"
          className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--ult-text-primary)',
          }}
        />
      </div>

      {/* Fullname */}
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          نام کامل (اختیاری)
        </label>
        <input
          type="text"
          value={fullname}
          onChange={(e) => onChange('fullname', e.target.value)}
          placeholder="نام و نام خانوادگی"
          className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--ult-text-primary)',
          }}
        />
      </div>

      {/* Brand Name */}
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          نام برند <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={brandName}
          onChange={(e) => onChange('brandName', e.target.value)}
          placeholder="نام برند خود را وارد کنید"
          className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--ult-text-primary)',
          }}
        />
      </div>

      {/* Logo Upload */}
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          لوگو
        </label>
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            value={logoUrl}
            onChange={(e) => onChange('logoUrl', e.target.value)}
            placeholder="آدرس لوگو یا آپلود کنید"
            className="flex-1 rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 min-w-[200px]"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'var(--ult-text-primary)',
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-4 py-2 rounded-xl text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--ult-primary)',
              color: '#ffffff',
            }}
          >
            {isUploading ? 'در حال آپلود...' : <Upload className="h-4 w-4 inline mr-1" />}
            آپلود
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="hidden"
          />
        </div>
        {uploadError && (
          <p className="text-xs text-red-400 mt-1">{uploadError}</p>
        )}
        {logoUrl && (
          <div className="mt-2 rounded-lg overflow-hidden w-16 h-16 border border-white/10">
            <img
              src={logoUrl}
              alt="Logo preview"
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = ''; }}
            />
          </div>
        )}
      </div>

      {/* Favicon */}
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          Favicon
        </label>
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            value={faviconUrl}
            onChange={(e) => onChange('faviconUrl', e.target.value)}
            placeholder="آدرس Favicon یا از لوگو استفاده کنید"
            className="flex-1 rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 min-w-[200px]"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'var(--ult-text-primary)',
            }}
          />
          <label className="flex items-center gap-2 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={!!faviconUrl && faviconUrl === logoUrl}
              onChange={(e) => handleUseLogoAsFavicon(e.target.checked)}
              className="w-4 h-4 rounded accent-primary"
              style={{ accentColor: 'var(--ult-primary)' }}
            />
            <span className="text-xs" style={{ color: 'var(--ult-text-secondary)' }}>
              استفاده از لوگو
            </span>
          </label>
        </div>
        {faviconUrl && (
          <div className="mt-2 rounded-lg overflow-hidden w-10 h-10 border border-white/10">
            <img
              src={faviconUrl}
              alt="Favicon preview"
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = ''; }}
            />
          </div>
        )}
      </div>

      {/* Theme Selection */}
      <div>
        <label className="block text-xs font-medium mb-2" style={{ color: 'var(--ult-text-secondary)' }}>
          انتخاب تم <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {THEME_KEYS.map((key) => {
            const theme = themesData[key];
            const isSelected = template === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange('template', key)}
                className={`p-3 rounded-2xl border-2 text-center transition ${
                  isSelected
                    ? 'border-ult-primary bg-ult-primary/10'
                    : 'border-white/10 hover:border-white/20'
                }`}
                style={{
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.05)' : 'transparent',
                }}
              >
                <div className="flex justify-center gap-1 mb-2">
                  <span className="w-6 h-6 rounded-full" style={{ backgroundColor: theme.primary }} />
                  <span className="w-6 h-6 rounded-full" style={{ backgroundColor: theme.background }} />
                </div>
                <div className="text-xs font-medium" style={{ color: 'var(--ult-text-primary)' }}>
                  {theme.name}
                </div>
                <div className="text-[9px] mt-0.5 truncate" style={{ color: 'var(--ult-text-muted)' }}>
                  {isSelected ? '✓ انتخاب شده' : ''}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onPrev}
          className="flex-1 rounded-full py-2.5 text-sm font-medium transition hover:bg-white/5"
          style={{
            color: 'var(--ult-text-secondary)',
            border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
          }}
        >
          قبلی
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-full py-2.5 text-sm font-semibold transition hover:opacity-80 disabled:opacity-50"
          style={{
            backgroundColor: 'var(--ult-primary)',
            color: '#ffffff',
          }}
        >
          {loading ? 'در حال ذخیره...' : 'ادامه'}
        </button>
      </div>
    </form>
  );
}