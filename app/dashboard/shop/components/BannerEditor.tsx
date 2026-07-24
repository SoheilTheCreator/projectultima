'use client';

import { useState, useRef } from 'react';
import { X, Upload } from 'lucide-react';
import { apiUrl } from '@/lib/config';
import { Banner, BannerFormData } from '../types';

interface BannerEditorProps {
  onClose: () => void;
  onSave: () => void;
  editingBanner?: Banner | null;
  clientId?: number;
}

export function BannerEditor({
  onClose,
  onSave,
  editingBanner = null,
  clientId = 1,
}: BannerEditorProps) {
  const isEditing = !!editingBanner;

  // Initialize state with fallbacks for nullable fields
  const [formData, setFormData] = useState<BannerFormData>({
    title: editingBanner?.title || '',
    subtitle: editingBanner?.subtitle || '',
    description: editingBanner?.description || '',
    image_url: editingBanner?.image_url || '',
    image_alt: editingBanner?.image_alt || '',
    cta_text: editingBanner?.cta_text || '',
    cta_link: editingBanner?.cta_link || '',
    cta_secondary_text: editingBanner?.cta_secondary_text || '',
    cta_secondary_link: editingBanner?.cta_secondary_link || '',
    badge_text: editingBanner?.badge_text || '',
    // Use nullish coalescing to provide default colors
    bg_color: editingBanner?.bg_color ?? '#000000',
    text_color: editingBanner?.text_color ?? '#ffffff',
    overlay_opacity: editingBanner?.overlay_opacity ?? 0.4,
    is_active: editingBanner?.is_active !== false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (key: keyof BannerFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // ===== Image Upload =====
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('فرمت تصویر پشتیبانی نمی‌شود.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('حجم تصویر نباید بیشتر از ۵ مگابایت باشد.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('component_key', 'banner');

      const res = await fetch('https://isoyek.com/ULT/API/UPLOAD.php', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      if (data.url) {
        handleChange('image_url', data.url);
      }
    } catch (err) {
      setError('خطا در آپلود تصویر');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    if (!formData.title && !formData.image_url) {
      setError('حداقل عنوان یا تصویر الزامی است.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = { ...formData, is_active: formData.is_active ? 1 : 0 };
      let url = apiUrl('/shop/banners.php?clientId=' + clientId);
      let method = 'POST';
      if (isEditing && editingBanner?.XID) {
        url = apiUrl(`/shop/banners.php?id=${editingBanner.XID}&clientId=${clientId}`);
        method = 'PUT';
      }
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok) {
        onSave();
      } else {
        setError(json.error || 'خطا در ذخیره بنر');
      }
    } catch (err) {
      console.error('Error saving banner:', err);
      setError('خطای شبکه. دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-2xl max-h-[90vh] rounded-3xl p-6 overflow-y-auto mt-10"
        style={{
          backgroundColor: 'var(--ult-card-bg, #1f0f0f)',
          border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
          boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold" style={{ color: 'var(--ult-text-primary)' }}>
            {isEditing ? 'ویرایش بنر' : 'بنر جدید'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 transition hover:bg-white/10"
            style={{ color: 'var(--ult-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              عنوان
            </label>
            <input
              type="text"
              value={formData.title as any}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="مثلاً: تخفیف ویژه تابستانه"
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>

          {/* Subtitle */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              زیرنویس
            </label>
            <input
              type="text"
              value={formData.subtitle || ''}
              onChange={(e) => handleChange('subtitle', e.target.value)}
              placeholder="زیرنویس (اختیاری)"
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              توضیحات
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={2}
              placeholder="توضیحات (اختیاری)"
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 resize-y"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              تصویر
            </label>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={formData.image_url || ''}
                onChange={(e) => handleChange('image_url', e.target.value)}
                placeholder="آدرس تصویر یا آپلود کنید"
                className="flex-1 rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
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
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
            {formData.image_url && (
              <div className="mt-2 rounded-lg overflow-hidden w-32 h-32 border border-white/10">
                <img
                  src={formData.image_url}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = ''; }}
                />
              </div>
            )}
          </div>

          {/* Image Alt */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              متن جایگزین تصویر
            </label>
            <input
              type="text"
              value={formData.image_alt || ''}
              onChange={(e) => handleChange('image_alt', e.target.value)}
              placeholder="متن جایگزین برای سئو"
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>

          {/* Badge */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              متن نشان
            </label>
            <input
              type="text"
              value={formData.badge_text || ''}
              onChange={(e) => handleChange('badge_text', e.target.value)}
              placeholder="مثلاً: پیشنهاد ویژه"
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>

          {/* CTA */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                متن دکمه اصلی
              </label>
              <input
                type="text"
                value={formData.cta_text || ''}
                onChange={(e) => handleChange('cta_text', e.target.value)}
                placeholder="مشاهده"
                className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--ult-text-primary)',
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                لینک دکمه اصلی
              </label>
              <input
                type="text"
                value={formData.cta_link || ''}
                onChange={(e) => handleChange('cta_link', e.target.value)}
                placeholder="/products"
                className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--ult-text-primary)',
                }}
              />
            </div>
          </div>

          {/* Secondary CTA */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                متن دکمه دوم
              </label>
              <input
                type="text"
                value={formData.cta_secondary_text || ''}
                onChange={(e) => handleChange('cta_secondary_text', e.target.value)}
                placeholder="بیشتر بدانید"
                className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--ult-text-primary)',
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                لینک دکمه دوم
              </label>
              <input
                type="text"
                value={formData.cta_secondary_link || ''}
                onChange={(e) => handleChange('cta_secondary_link', e.target.value)}
                placeholder="/about"
                className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--ult-text-primary)',
                }}
              />
            </div>
          </div>

          {/* Colors & Opacity */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                رنگ پس‌زمینه
              </label>
              <input
                type="color"
                // Use nullish coalescing to guarantee string
                value={formData.bg_color ?? '#000000'}
                onChange={(e) => handleChange('bg_color', e.target.value)}
                className="w-full h-10 rounded-xl cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                رنگ متن
              </label>
              <input
                type="color"
                value={formData.text_color ?? '#ffffff'}
                onChange={(e) => handleChange('text_color', e.target.value)}
                className="w-full h-10 rounded-xl cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                شفافیت اوورلی
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={formData.overlay_opacity ?? 0}
                onChange={(e) => handleChange('overlay_opacity', parseFloat(e.target.value))}
                className="w-full"
              />
              <span className="text-xs" style={{ color: 'var(--ult-text-muted)' }}>
                {Math.round((formData.overlay_opacity ?? 0) * 100)}%
              </span>
            </div>
          </div>

          {/* Active toggle */}
          <div className="flex items-center gap-3 pt-2">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => handleChange('is_active', e.target.checked)}
                className="sr-only peer"
              />
              <div
                className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"
                style={{
                  backgroundColor: formData.is_active ? 'var(--ult-primary)' : 'rgba(255,255,255,0.2)',
                }}
              />
            </label>
            <span className="text-sm" style={{ color: 'var(--ult-text-secondary)' }}>
              فعال
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSave}
            disabled={loading}
            className="rounded-full px-6 py-2.5 text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--ult-primary)',
              color: '#ffffff',
            }}
          >
            {loading ? 'در حال ذخیره...' : 'ذخیره'}
          </button>
          <button
            onClick={onClose}
            className="rounded-full px-6 py-2.5 text-sm font-medium transition hover:bg-white/5"
            style={{
              color: 'var(--ult-text-secondary)',
              border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
            }}
          >
            لغو
          </button>
        </div>
      </div>
    </div>
  );
}