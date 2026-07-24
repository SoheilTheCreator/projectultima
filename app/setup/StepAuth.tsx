'use client';

interface StepAuthProps {
  phone: string;
  password: string;
  loading: boolean;
  error: string | null;
  adminExists: boolean | null;
  supportPhone: string; // phone number to call for activation
  onChange: (field: string, value: string) => void;
  onCheck: () => void;
  onNext: () => void;
}

export function StepAuth({
  phone,
  password,
  loading,
  error,
  adminExists,
  supportPhone,
  onChange,
  onCheck,
  onNext,
}: StepAuthProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCheck();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
          شماره موبایل <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={phone}
          onChange={(e) => onChange('phone', e.target.value)}
          placeholder="09xx xxx xxxx"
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
          رمز عبور <span className="text-red-400">*</span>
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => onChange('password', e.target.value)}
          placeholder="رمز عبور خود را وارد کنید"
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

      {/* Check button (initial state) */}
      {adminExists === null && (
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full py-3 text-sm font-semibold transition hover:opacity-80 disabled:opacity-50"
          style={{
            backgroundColor: 'var(--ult-primary)',
            color: '#ffffff',
          }}
        >
          {loading ? 'در حال بررسی...' : 'ورود'}
        </button>
      )}

      {/* User exists → proceed */}
      {adminExists === true && (
        <button
          type="button"
          onClick={onNext}
          className="w-full rounded-full py-3 text-sm font-semibold transition hover:opacity-80"
          style={{
            backgroundColor: 'var(--ult-primary)',
            color: '#ffffff',
          }}
        >
          ادامه
        </button>
      )}

      {/* User doesn't exist → call support */}
      {adminExists === false && (
        <div className="space-y-3">
          <p className="text-sm text-center" style={{ color: 'var(--ult-text-secondary)' }}>
            حساب کاربری برای این شماره وجود ندارد.
          </p>
          <a
            href={`tel:${supportPhone}`}
            className="block w-full rounded-full py-3 text-sm font-semibold text-center transition hover:opacity-80"
            style={{
              backgroundColor: '#f59e0b',
              color: '#ffffff',
            }}
          >
            فعالسازی برنامه
          </a>
        </div>
      )}
    </form>
  );
}