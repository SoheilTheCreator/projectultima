'use client';

interface StepContactProps {
  contactEmail: string;
  contactPhone: string;
  address: string;
  instagram: string;
  telegram: string;
  onChange: (field: string, value: string) => void;
  onNext: () => void;
  onPrev: () => void;
  loading: boolean;
  error: string | null;
}

export function StepContact({
  contactEmail,
  contactPhone,
  address,
  instagram,
  telegram,
  onChange,
  onNext,
  onPrev,
  loading,
  error,
}: StepContactProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          ایمیل <span className="text-red-400">*</span>
        </label>
        <input
          type="email"
          value={contactEmail}
          onChange={(e) => onChange('contactEmail', e.target.value)}
          placeholder="ایمیل خود را وارد کنید"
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
          تلفن
        </label>
        <input
          type="text"
          value={contactPhone}
          onChange={(e) => onChange('contactPhone', e.target.value)}
          placeholder="تلفن فروشگاه (اختیاری)"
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
          آدرس
        </label>
        <textarea
          value={address}
          onChange={(e) => onChange('address', e.target.value)}
          rows={2}
          placeholder="آدرس فروشگاه (اختیاری)"
          className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 resize-y"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--ult-text-primary)',
          }}
        />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          اینستاگرام
        </label>
        <input
          type="text"
          value={instagram}
          onChange={(e) => onChange('instagram', e.target.value)}
          placeholder="آدرس اینستاگرام (اختیاری)"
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
          تلگرام
        </label>
        <input
          type="text"
          value={telegram}
          onChange={(e) => onChange('telegram', e.target.value)}
          placeholder="آدرس تلگرام (اختیاری)"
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