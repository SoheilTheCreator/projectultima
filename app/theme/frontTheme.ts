// app/theme/frontTheme.ts

export type FrontThemeConfig = {
  background: string;
  headerBg: string;
  cardBg: string;
  border: string;
  borderLight: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryBg: string;
  primaryBgHover: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  error: string;
  errorBg: string;
  radius?: string;
  font?: string;
  fontHeading?: string;
};

// تم پیش‌فرض فروشگاه
export const defaultFrontTheme: FrontThemeConfig = {
  background: '#140a0a',
  headerBg: '#180d0d',
  cardBg: '#1f0f0f',
  border: 'rgba(190, 18, 60, 0.3)',
  borderLight: 'rgba(190, 18, 60, 0.2)',
  textPrimary: '#ffffff',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  primary: '#f43f5e',
  primaryLight: '#fb7185',
  primaryDark: '#e11d48',
  primaryBg: 'rgba(244, 63, 94, 0.15)',
  primaryBgHover: 'rgba(244, 63, 94, 0.25)',
  success: '#34d399',
  successBg: 'rgba(52, 211, 153, 0.15)',
  warning: '#fbbf24',
  warningBg: 'rgba(251, 191, 36, 0.15)',
  error: '#f87171',
  errorBg: 'rgba(248, 113, 113, 0.15)',
  radius: '0.5rem',
  font: 'Yekan',
  fontHeading: 'B_Titr',
};

// تابع برای اعمال تم روی ریشه سند
export function applyFrontTheme(theme: FrontThemeConfig) {
  const root = document.documentElement;
  
  root.style.setProperty('--ult-background', theme.background);
  root.style.setProperty('--ult-header-bg', theme.headerBg);
  root.style.setProperty('--ult-card-bg', theme.cardBg);
  root.style.setProperty('--ult-border', theme.border);
  root.style.setProperty('--ult-border-light', theme.borderLight);
  root.style.setProperty('--ult-text-primary', theme.textPrimary);
  root.style.setProperty('--ult-text-secondary', theme.textSecondary);
  root.style.setProperty('--ult-text-muted', theme.textMuted);
  root.style.setProperty('--ult-primary', theme.primary);
  root.style.setProperty('--ult-primary-light', theme.primaryLight);
  root.style.setProperty('--ult-primary-dark', theme.primaryDark);
  root.style.setProperty('--ult-primary-bg', theme.primaryBg);
  root.style.setProperty('--ult-primary-bg-hover', theme.primaryBgHover);
  root.style.setProperty('--ult-success', theme.success);
  root.style.setProperty('--ult-success-bg', theme.successBg);
  root.style.setProperty('--ult-warning', theme.warning);
  root.style.setProperty('--ult-warning-bg', theme.warningBg);
  root.style.setProperty('--ult-error', theme.error);
  root.style.setProperty('--ult-error-bg', theme.errorBg);
  root.style.setProperty('--ult-radius', theme.radius || '0.5rem');
  root.style.setProperty('--ult-font', theme.font || 'Yekan');
  root.style.setProperty('--ult-font-heading', theme.fontHeading || 'B_Titr');
}

// تابع برای برگردوندن به تم پیش‌فرض (در صورت نیاز)
export function resetFrontTheme() {
  applyFrontTheme(defaultFrontTheme);
}