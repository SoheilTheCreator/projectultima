'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Boxes,
  ReceiptText,
  Users,
  Settings,
  ChevronDown,
  X,
  LogOut,
  User,
} from 'lucide-react';
import navData from './nav.json';
import { useAuth } from '../context/AuthContext';

const icons = {
  LayoutDashboard,
  Boxes,
  ReceiptText,
  Users,
  Settings,
} as const;

type NavItem = {
  name: string;
  link: string;
  icon: keyof typeof icons;
};

type NavGroup = {
  tab: string;
  items: NavItem[];
};

export default function DashboardNav({
  mobile = false,
  onClose,
}: {
  mobile?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const groups = navData as NavGroup[];
  const { user, logout } = useAuth();

  // Initially only the first tab is open
  const initialOpenState = groups.reduce((acc, group, index) => {
    acc[group.tab] = index === 0;
    return acc;
  }, {} as Record<string, boolean>);

  const [openTabs, setOpenTabs] = useState<Record<string, boolean>>(initialOpenState);

  const toggleTab = (tabName: string) => {
    setOpenTabs((prev) => {
      if (prev[tabName]) {
        return { ...prev, [tabName]: false };
      }
      const newState: Record<string, boolean> = {};
      for (const key in prev) {
        newState[key] = key === tabName;
      }
      return newState;
    });
  };

  const screenName = user?.screenName || 'کاربر';

  return (
    <nav className={`flex h-full flex-col ${mobile ? 'gap-4' : 'gap-6'}`}>
      {/* --- Clean Header --- */}
      <div className="rounded-2xl border border-[var(--ult-border-light,#e2e8f0)] bg-[var(--ult-card-bg,#f1f5f9)] p-4 text-right transition hover:border-[var(--ult-border,#000)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ult-primary-bg,rgba(16,185,129,0.12))] text-[var(--ult-primary,#10b981)]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-[var(--ult-text-muted,#475569)]">خوش آمدید</p>
              <h2 className="text-lg font-semibold text-[var(--ult-text-primary,#000000)]">
                {screenName}
              </h2>
            </div>
          </div>
          {mobile && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--ult-border-light,#e2e8f0)] bg-[var(--ult-background,#ffffff)] p-2 text-[var(--ult-text-secondary,#0f172a)] hover:bg-[var(--ult-primary-bg-hover,rgba(16,185,129,0.22))]"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* --- Main Navigation --- */}
      <div className="flex-1 space-y-4 overflow-y-auto pr-1">
        {groups.map((group) => {
          const isOpen = openTabs[group.tab];

          return (
            <div key={group.tab} className="space-y-2">
              <button
                type="button"
                onClick={() => toggleTab(group.tab)}
                className="group flex w-full items-center justify-between rounded-xl px-3 py-2 transition hover:bg-[var(--ult-primary-bg,rgba(16,185,129,0.05))]"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--ult-text-muted,#475569)] transition group-hover:text-[var(--ult-text-primary,#000000)]">
                  {group.tab}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[var(--ult-text-muted,#475569)] transition-transform duration-200 ${
                    isOpen ? 'rotate-0' : '-rotate-90'
                  } group-hover:text-[var(--ult-text-primary,#000000)]`}
                />
              </button>

              <div
                className={`space-y-1 overflow-hidden transition-all duration-300 ${
                  isOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
                }`}
              >
                {group.items.map((item) => {
                  const Icon = icons[item.icon] ?? LayoutDashboard;
                  const active = pathname === item.link || pathname.startsWith(item.link + '/');

                  return (
                    <Link
                      key={item.link}
                      href={item.link}
                      onClick={mobile ? onClose : undefined}
                      className={`
                        group flex items-center gap-3 rounded-xl border-l-4 px-4 py-2.5 text-sm 
                        transition-all duration-200 transform translate-x-0 
                        bg-[var(--ult-primary-bg,rgba(16,185,129,0))] bg-opacity-0 
                        hover:bg-opacity-50 hover:-translate-x-1
                        ${
                          active
                            ? 'border-[var(--ult-primary,#10b981)] bg-opacity-100 font-bold text-[var(--ult-primary,#10b981)]'
                            : 'border-transparent text-[var(--ult-text-secondary,#0f172a)] hover:border-[var(--ult-border,#000000)] hover:text-[var(--ult-text-primary,#000000)]'
                        }
                      `}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 transition ${
                          active ? 'text-[var(--ult-primary,#10b981)]' : 'text-[var(--ult-text-muted,#475569)] group-hover:text-[var(--ult-text-primary,#000000)]'
                        }`}
                      />
                      <span className="font-medium">{item.name}</span>
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--ult-primary,#10b981)]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* --- Logout --- */}
      <div className="mt-auto border-t border-[var(--ult-border-light,#e2e8f0)] pt-4">
        <button
          type="button"
          onClick={() => {
            if (mobile && onClose) onClose();
            logout?.();
          }}
          className="flex w-full items-center gap-3 rounded-xl border border-[var(--ult-error,rgba(239,68,68,0.2))] bg-[var(--ult-error-bg,rgba(239,68,68,0.06))] px-4 py-3 text-sm font-medium text-[var(--ult-error,#ef4444)] transition hover:bg-[var(--ult-error-bg,rgba(239,68,68,0.15))] hover:shadow-sm"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>خروج از سیستم</span>
        </button>
      </div>
    </nav>
  );
}