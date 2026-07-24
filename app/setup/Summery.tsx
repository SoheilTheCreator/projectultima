'use client';

const PRESET_THEMES: Record<string, { label: string }> = {
  'Emerald Tide': { label: 'Emerald Tide' },
  'Sunset Glow': { label: 'Sunset Glow' },
  'Ocean Blue': { label: 'Ocean Blue' },
  'Neon Cyber': { label: 'Neon Cyber' },
  'Light Minimal': { label: 'Light Minimal' },
  'Warm Clay': { label: 'Warm Clay' },
  'Forest Glade': { label: 'Forest Glade' },
  'Stormy Night': { label: 'Stormy Night' },
};

interface SummaryProps {
  brandName: string;
  template: string;
  contactEmail: string;
  contactPhone: string;
  heroTitle: string;
  currency: string;
  paymentMethods: string[];
  accountTier: string;      // from clients.subscription_tier
  maxAdmins: number;        // from clients.max_admins
  maxProducts: number;      // from clients.max_products
  onFinish: () => void;
  onPrev: () => void;
  loading: boolean;
  error: string | null;
}

export function Summary({
  brandName,
  template,
  contactEmail,
  contactPhone,
  heroTitle,
  currency,
  paymentMethods,
  accountTier,
  maxAdmins,
  maxProducts,
  onFinish,
  onPrev,
  loading,
  error,
}: SummaryProps) {
  const paymentLabels: Record<string, string> = {
    cod: 'نقدی',
    card: 'کارت به کارت',
    transfer: 'انتقال بانکی',
  };

  const tierLabels: Record<string, string> = {
    basic: 'پایه',
    pro: 'حرفه‌ای',
    enterprise: 'سازمانی',
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2 text-sm">
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>نام برند:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{brandName || '-'}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>تم:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{PRESET_THEMES[template]?.label || template}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>ایمیل:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{contactEmail || '-'}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>تلفن:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{contactPhone || '-'}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>عنوان صفحه اصلی:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{heroTitle || '-'}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>ارز:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{currency}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>روش‌های پرداخت:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>
            {paymentMethods.map((m) => paymentLabels[m] || m).join('، ') || '-'}
          </span>
        </div>
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>سطح اشتراک:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{tierLabels[accountTier] || accountTier}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-white/10">
          <span style={{ color: 'var(--ult-text-muted)' }}>حداکثر ادمین:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{maxAdmins}</span>
        </div>
        <div className="flex justify-between py-2">
          <span style={{ color: 'var(--ult-text-muted)' }}>حداکثر محصول:</span>
          <span style={{ color: 'var(--ult-text-primary)' }}>{maxProducts}</span>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20">
        <p className="text-xs text-green-400 text-center">
          تمام اطلاعات شما ذخیره خواهد شد و سایت آماده استفاده است.
        </p>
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
          onClick={onFinish}
          disabled={loading}
          className="flex-1 rounded-full py-2.5 text-sm font-semibold transition hover:opacity-80 disabled:opacity-50"
          style={{
            backgroundColor: 'var(--ult-primary)',
            color: '#ffffff',
          }}
        >
          {loading ? 'در حال ثبت...' : 'ثبت نهایی'}
        </button>
      </div>
    </div>
  );
}