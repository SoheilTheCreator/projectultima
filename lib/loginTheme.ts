// lib/loginTheme.ts
export const loginTheme = {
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