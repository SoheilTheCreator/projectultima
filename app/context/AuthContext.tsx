'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type ThemeConfig = {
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
  font?: string;
  name?: string;
  radius?: string;
  fontHeading?: string;
};

export type AccountTier = 'bronze' | 'silver' | 'gold' | 'emerald' | string;

export type AuthUser = {
  XID?: number;
  screenName: string;
  role: string;
  accountTier: AccountTier;
  theme?: ThemeConfig;
  client_id?: number | null;
};

type LoginPayload = {
  XID?: number;
  screenName: string;
  role: string;
  accountTier: AccountTier;
  theme?: ThemeConfig;
  accessToken?: string;
  refreshToken?: string;
  client_id?: number | null;
};

type AuthContextValue = {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoggedIn: boolean;
  isHydrated: boolean;
  isThemeApplied: boolean;
  login: (payload: LoginPayload) => void;
  logout: () => void;
  setUser: (user: AuthUser | null) => void;
  updateUser: (updates: Partial<AuthUser>) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'authUser';
const SESSION_EXPIRY_KEY = 'sessionExpiry';

// 8 hours in milliseconds
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isThemeApplied, setIsThemeApplied] = useState(false);

  // Apply theme to root styles
  useEffect(() => {
    const root = document.documentElement;
    if (user?.theme) {
      const t = user.theme;
      root.style.setProperty('--ult-background', t.background || '#140a0a');
      root.style.setProperty('--ult-header-bg', t.headerBg || '#180d0d');
      root.style.setProperty('--ult-card-bg', t.cardBg || '#1f0f0f');
      root.style.setProperty('--ult-border', t.border || 'rgba(190, 18, 60, 0.3)');
      root.style.setProperty('--ult-border-light', t.borderLight || 'rgba(190, 18, 60, 0.2)');
      root.style.setProperty('--ult-text-primary', t.textPrimary || '#ffffff');
      root.style.setProperty('--text-primary', t.textPrimary || '#ffffff');
      root.style.setProperty('--ult-text-secondary', t.textSecondary || '#cbd5e1');
      root.style.setProperty('--ult-text-muted', t.textMuted || '#94a3b8');
      root.style.setProperty('--ult-primary', t.primary || '#f43f5e');
      root.style.setProperty('--ult-primary-light', t.primaryLight || '#fb7185');
      root.style.setProperty('--ult-primary-dark', t.primaryDark || '#e11d48');
      root.style.setProperty('--ult-primary-bg', t.primaryBg || 'rgba(244, 63, 94, 0.15)');
      root.style.setProperty('--ult-primary-bg-hover', t.primaryBgHover || 'rgba(244, 63, 94, 0.25)');
      root.style.setProperty('--ult-success', t.success || '#34d399');
      root.style.setProperty('--ult-success-bg', t.successBg || 'rgba(52, 211, 153, 0.15)');
      root.style.setProperty('--ult-warning', t.warning || '#fbbf24');
      root.style.setProperty('--ult-warning-bg', t.warningBg || 'rgba(251, 191, 36, 0.15)');
      root.style.setProperty('--ult-error', t.error || '#f87171');
      root.style.setProperty('--ult-error-bg', t.errorBg || 'rgba(248, 113, 113, 0.15)');
    } else {
      root.style.removeProperty('--ult-background');
      root.style.removeProperty('--ult-header-bg');
      root.style.removeProperty('--ult-card-bg');
      root.style.removeProperty('--ult-border');
      root.style.removeProperty('--ult-border-light');
      root.style.removeProperty('--ult-text-primary');
      root.style.removeProperty('--text-primary');
      root.style.removeProperty('--ult-text-secondary');
      root.style.removeProperty('--ult-text-muted');
      root.style.removeProperty('--ult-primary');
      root.style.removeProperty('--ult-primary-light');
      root.style.removeProperty('--ult-primary-dark');
      root.style.removeProperty('--ult-primary-bg');
      root.style.removeProperty('--ult-primary-bg-hover');
    }
    setIsThemeApplied(true);
  }, [user]);

  // Hydration from localStorage + session expiry check
  useEffect(() => {
    const savedUser = localStorage.getItem(USER_KEY);
    const savedAccessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
    const savedRefreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    const savedExpiry = localStorage.getItem(SESSION_EXPIRY_KEY);

    // Check if session is still valid
    let sessionValid = true;
    if (savedExpiry) {
      const expiryTime = parseInt(savedExpiry, 10);
      if (Date.now() > expiryTime) {
        sessionValid = false;
        // Clear expired session
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(SESSION_EXPIRY_KEY);
      }
    }

    if (sessionValid && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setAccessToken(savedAccessToken || null);
        setRefreshToken(savedRefreshToken || null);
      } catch {
        // Invalid JSON, clear everything
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(SESSION_EXPIRY_KEY);
      }
    }

    setIsHydrated(true);
  }, []);

  // Login: store user, tokens, and session expiry
  const login = (payload: LoginPayload) => {
    const nextUser: AuthUser = {
      XID: payload.XID,
      screenName: payload.screenName,
      role: payload.role,
      accountTier: payload.accountTier,
      theme: payload.theme,
      client_id: payload.client_id ?? null,
    };

    const expiryTime = Date.now() + SESSION_DURATION_MS;

    setIsThemeApplied(false);
    setUser(nextUser);
    setAccessToken(payload.accessToken ?? null);
    setRefreshToken(payload.refreshToken ?? null);

    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    if (payload.accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, payload.accessToken);
    if (payload.refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, payload.refreshToken);
    localStorage.setItem(SESSION_EXPIRY_KEY, String(expiryTime));
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(SESSION_EXPIRY_KEY);
  };

  const updateUser = (updates: Partial<AuthUser>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  };

  const value = useMemo(
    () => ({
      user,
      accessToken,
      refreshToken,
      isLoggedIn: !!user,
      isHydrated,
      isThemeApplied,
      login,
      logout,
      setUser,
      updateUser,
    }),
    [user, accessToken, refreshToken, isHydrated, isThemeApplied, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}