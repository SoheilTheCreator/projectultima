'use client';

interface StepShopProps {
  currency: string;
  shippingCost: number;
  freeShippingThreshold: number;
  taxRate: number;
  paymentMethods: string[];
  shippingZones: string;
  onChange: (field: string, value: any) => void;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void; // ← added
  loading: boolean;
  error: string | null;
}

export function StepShop({
  currency,
  shippingCost,
  freeShippingThreshold,
  taxRate,
  paymentMethods,
  shippingZones,
  onChange,
  onNext,
  onPrev,
  onSkip,
  loading,
  error,
}: StepShopProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          ارز <span className="text-red-400">*</span>
        </label>
        <select
          value={currency}
          onChange={(e) => onChange('currency', e.target.value)}
          className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 appearance-none"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--ult-text-primary)',
          }}
        >
          <option value="تومان">تومان</option>
          <option value="ریال">ریال</option>
          <option value="دلار">دلار</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          هزینه ارسال (تومان)
        </label>
        <input
          type="number"
          value={shippingCost}
          onChange={(e) => onChange('shippingCost', parseFloat(e.target.value) || 0)}
          placeholder="مثلاً: ۵۰۰۰۰"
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
          آستانه ارسال رایگان (تومان)
        </label>
        <input
          type="number"
          value={freeShippingThreshold}
          onChange={(e) => onChange('freeShippingThreshold', parseFloat(e.target.value) || 0)}
          placeholder="مثلاً: ۵۰۰۰۰۰"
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
          مالیات (درصد)
        </label>
        <input
          type="number"
          value={taxRate}
          onChange={(e) => onChange('taxRate', parseFloat(e.target.value) || 0)}
          placeholder="مثلاً: ۹"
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
          روش‌های پرداخت
        </label>
        <div className="flex flex-wrap gap-3">
          {[
            { value: 'cod', label: 'نقدی (پرداخت در محل)' },
            { value: 'card', label: 'کارت به کارت' },
            { value: 'transfer', label: 'انتقال بانکی' },
          ].map((method) => (
            <label key={method.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={paymentMethods.includes(method.value)}
                onChange={(e) => {
                  if (e.target.checked) {
                    onChange('paymentMethods', [...paymentMethods, method.value]);
                  } else {
                    onChange('paymentMethods', paymentMethods.filter((p: string) => p !== method.value));
                  }
                }}
                className="w-4 h-4 rounded accent-primary"
                style={{ accentColor: 'var(--ult-primary)' }}
              />
              <span className="text-sm" style={{ color: 'var(--ult-text-secondary)' }}>
                {method.label}
              </span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          مناطق ارسال (با کاما جدا کنید)
        </label>
        <input
          type="text"
          value={shippingZones}
          onChange={(e) => onChange('shippingZones', e.target.value)}
          placeholder="تهران، مشهد، اصفهان"
          className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--ult-text-primary)',
          }}
        />
      </div>

      {/* Skip button */}
      <button
        type="button"
        onClick={onSkip}
        className="w-full rounded-full py-2.5 text-sm font-medium transition hover:bg-white/5"
        style={{
          color: 'var(--ult-text-secondary)',
          border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
        }}
      >
        رد شدن از تنظیمات بانکی
      </button>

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