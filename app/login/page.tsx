'use client';

import { useState } from 'react';
import { Mail, Lock, ArrowRight, Shield, Sparkles, UserPlus } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';
import { apiUrl } from '@/lib/config';

// ===== آبجکت تم =====
const loginTheme = {
  page: 'bg-[#0b0f14]',
  text: {
    primary: 'text-white',
    secondary: 'text-slate-300',
    muted: 'text-slate-400',
  },
  card: {
    wrapper:
      'relative rounded-[2rem] border border-white/15 bg-[linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.06))] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl',
    glow: 'absolute -inset-1 rounded-[2rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.22),rgba(255,255,255,0.04),rgba(255,255,255,0.14))] blur-xl',
  },
  input: {
    wrapper:
      'flex items-center gap-3 rounded-2xl border border-white/12 bg-[#11161d]/90 px-4 py-3 text-slate-200 transition focus-within:border-white/30 focus-within:ring-2 focus-within:ring-slate-100/40',
    field: 'w-full bg-transparent text-sm outline-none text-white',
    icon: 'h-4 w-4 text-slate-400',
  },
  button: {
    primary:
      'group flex w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#f8fafc,#94a3b8,#e2e8f0)] px-4 py-3.5 text-sm font-semibold text-slate-900 shadow-[0_12px_30px_rgba(255,255,255,0.14)] transition hover:brightness-110',
  },
  badge:
    'mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 backdrop-blur-xl',
  tab: {
    container: 'flex rounded-2xl border border-white/10 bg-white/6 p-1',
    active: 'rounded-xl px-4 py-2 text-sm font-medium bg-white text-slate-900',
    inactive:
      'rounded-xl px-4 py-2 text-sm font-medium text-slate-300 hover:text-white',
  },
  featureBox:
    'rounded-2xl border border-white/12 bg-white/6 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]',
};

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [uname, setUname] = useState('');
  const [passw, setPassw] = useState('');
  const [screenname, setScreenname] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = { uname, passw };
      const response = await axios.post(apiUrl('/auth/login.php'), payload, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      });

      console.log('🔑 Login response:', response.data);

      if (response.data.status === 'success') {
        const { user, accessToken, refreshToken } = response.data;

        login({
          XID: user.XID,
          screenName: user.screenName,
          role: user.role,
          accountTier: user.accountTier || 'ultima',
          accessToken: accessToken || undefined,
          refreshToken: refreshToken || undefined,
          theme: user.theme,
          client_id: user.client_id,
        });

        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'خطای شبکه');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className={`${loginTheme.page} min-h-screen overflow-hidden text-white`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.22),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(255,255,255,0.10),_transparent_22%),radial-gradient(circle_at_bottom,_rgba(71,85,105,0.35),_transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),transparent_20%,transparent_80%,rgba(255,255,255,0.05))]" />
      <div className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:72px_72px]" />

      <main className="relative mx-auto flex min-h-screen max-w-7xl items-center px-6 py-10 lg:px-10">
        <div className="grid w-full gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <section className="max-w-xl text-right">
            <div className={loginTheme.badge}>
              <Sparkles className="h-4 w-4 text-slate-200" />
              <span className="text-sm tracking-wide text-slate-200">
                پنل ورود امن
              </span>
            </div>
          </section>

          <section className="relative">
            <div className={loginTheme.card.glow} />
            <div className={loginTheme.card.wrapper}>
              <div className="mb-6 flex items-center justify-between gap-3">
                <div className={loginTheme.tab.container}>
                  <button
                    type="button"
                    onClick={() => setTab('login')}
                    className={
                      tab === 'login'
                        ? loginTheme.tab.active
                        : loginTheme.tab.inactive
                    }
                  >
                    ورود
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('signup')}
                    className={
                      tab === 'signup'
                        ? loginTheme.tab.active
                        : loginTheme.tab.inactive
                    }
                  >
                    ثبت‌نام
                  </button>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/8 p-3 text-slate-200">
                  {tab === 'login' ? (
                    <Shield className="h-5 w-5" />
                  ) : (
                    <UserPlus className="h-5 w-5" />
                  )}
                </div>
              </div>

              {error && (
                <div className="mb-4 rounded-2xl bg-rose-500/15 p-3 text-right text-sm text-rose-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-right">
                {tab === 'signup' && (
                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-300">
                      نام نمایشی
                    </span>
                    <div className={loginTheme.input.wrapper}>
                      <UserPlus className={loginTheme.input.icon} />
                      <input
                        value={screenname}
                        onChange={(e) => setScreenname(e.target.value)}
                        type="text"
                        className={loginTheme.input.field}
                      />
                    </div>
                  </label>
                )}

                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">
                    نام کاربری
                  </span>
                  <div className={loginTheme.input.wrapper}>
                    <Mail className={loginTheme.input.icon} />
                    <input
                      value={uname}
                      onChange={(e) => setUname(e.target.value)}
                      type="text"
                      className={loginTheme.input.field}
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">
                    رمز عبور
                  </span>
                  <div className={loginTheme.input.wrapper}>
                    <Lock className={loginTheme.input.icon} />
                    <input
                      value={passw}
                      onChange={(e) => setPassw(e.target.value)}
                      type={showPassword ? 'text' : 'password'}
                      className={loginTheme.input.field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="text-xs font-medium text-slate-300 transition hover:text-white"
                    >
                      {showPassword ? 'پنهان' : 'نمایش'}
                    </button>
                  </div>
                </label>

                <div className="flex items-center justify-between text-sm text-slate-400">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-white/20 bg-transparent accent-slate-200"
                    />
                    مرا به خاطر بسپار
                  </label>
                  <button type="button" className="transition hover:text-white">
                    فراموشی رمز؟
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={loginTheme.button.primary}
                >
                  {loading
                    ? 'در حال ورود...'
                    : tab === 'login'
                    ? 'ورود'
                    : 'ثبت‌نام'}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </button>
              </form>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/6 p-4 text-sm text-slate-300">
                تمام حقوق مال خودمنه بچه خوشکل
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}