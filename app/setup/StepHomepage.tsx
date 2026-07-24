'use client';

interface StepHomepageProps {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaLink: string;
  onChange: (field: string, value: string) => void;
  onNext: () => void;
  onPrev: () => void;
  loading: boolean;
  error: string | null;
}

export function StepHomepage({
  heroTitle,
  heroSubtitle,
  heroCtaText,
  heroCtaLink,
  onChange,
  onNext,
  onPrev,
  loading,
  error,
}: StepHomepageProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          عنوان صفحه اصلی <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={heroTitle}
          onChange={(e) => onChange('heroTitle', e.target.value)}
          placeholder="مثلاً: فروشگاه تخصصی دیجیتال"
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
          زیرنویس صفحه اصلی
        </label>
        <input
          type="text"
          value={heroSubtitle}
          onChange={(e) => onChange('heroSubtitle', e.target.value)}
          placeholder="زیرنویس صفحه اصلی (اختیاری)"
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
          متن دکمه صفحه اصلی
        </label>
        <input
          type="text"
          value={heroCtaText}
          onChange={(e) => onChange('heroCtaText', e.target.value)}
          placeholder="مثلاً: شروع خرید"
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
          لینک دکمه صفحه اصلی
        </label>
        <input
          type="text"
          value={heroCtaLink}
          onChange={(e) => onChange('heroCtaLink', e.target.value)}
          placeholder="/products"
          className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--ult-text-primary)',
          }}
        />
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