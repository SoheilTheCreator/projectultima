'use client';

import React, { useState, useMemo } from 'react';

export interface CustomerRecord {
  id: number;
  fullname: string;
  mainPhone: string;
  sidePhones: string | string[];
  tags: string | string[];
  address: string;
  origin: string;
  status: 'active' | 'inactive' | 'suspended';
  credit: number;
  debt: number;
}

interface CrmViewProps {
  customers: CustomerRecord[];
  isLoading?: boolean;
}

export default function CrmView({ customers, isLoading = false }: CrmViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'debt' | 'credit' | 'id'>('id');

  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});

  const toggleCard = (uniqueKey: string) => {
    setExpandedCardIds((prev) => ({
      ...prev,
      [uniqueKey]: !prev[uniqueKey],
    }));
  };

  // Normalize incoming data (parsing raw stringified JSON arrays if present)
  const normalizedCustomers = useMemo(() => {
    return (customers || []).map((c, index) => {
      let cleanPhones: string[] = [];
      let cleanTags: string[] = [];

      try {
        cleanPhones =
          typeof c.sidePhones === 'string' ? JSON.parse(c.sidePhones || '[]') : c.sidePhones || [];
      } catch (e) {
        console.error('Phone data parse error', e);
      }

      try {
        cleanTags = typeof c.tags === 'string' ? JSON.parse(c.tags || '[]') : c.tags || [];
      } catch (e) {
        console.error('Tag data parse error', e);
      }

      return {
        ...c,
        parsedPhones: cleanPhones,
        parsedTags: cleanTags,
        virtualUniqueKey: `${c.id || 'cust'}-${index}`,
      };
    });
  }, [customers]);

  // Client-Side Filtration and Sorting Logic
  const filteredRecords = useMemo(() => {
    return normalizedCustomers
      .filter((item) => {
        const clientName = item.fullname || '';
        const clientPhone = item.mainPhone || '';
        const clientStatus = item.status || 'active';

        const matchesSearch =
          clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          clientPhone.includes(searchTerm);

        const matchesStatus = statusFilter === 'all' || clientStatus === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const nameA = a.fullname || '';
        const nameB = b.fullname || '';
        const debtA = a.debt || 0;
        const debtB = b.debt || 0;
        const creditA = a.credit || 0;
        const creditB = b.credit || 0;
        const idA = a.id || 0;
        const idB = b.id || 0;

        if (sortBy === 'name') return nameA.localeCompare(nameB, 'fa');
        if (sortBy === 'debt') return debtB - debtA;
        if (sortBy === 'credit') return creditB - creditA;
        return idB - idA;
      });
  }, [normalizedCustomers, searchTerm, statusFilter, sortBy]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center bg-ult-bg" dir="rtl">
        <div className="flex items-center gap-3 text-ult-text-secondary">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-ult-brand border-t-transparent" />
          <span className="text-sm font-bold">در حال بازیابی پرونده‌های تجاری...</span>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-ult-bg p-3 sm:p-6 font-sans antialiased text-ult-text-primary">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Control and Search Interface Header Box */}
        <div className="rounded-2xl border border-ult-border bg-ult-card p-4 sm:p-6 shadow-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="w-full lg:max-w-md">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="جستجو بر اساس نام مشتری یا شماره تماس اصلی..."
                className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm outline-none transition-all focus:border-ult-brand placeholder:text-ult-text-muted/40"
              />
            </div>

            {/* Micro Filter Control Row */}
            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-ult-border bg-ult-bg px-3 py-2.5 text-xs font-bold outline-none cursor-pointer transition-all focus:border-ult-brand"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="active">فعال</option>
                <option value="inactive">غیرفعال موقت</option>
                <option value="suspended">مسدود حساب</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="col-span-2 sm:col-span-1 rounded-xl border border-ult-border bg-ult-bg px-3 py-2.5 text-xs font-bold outline-none cursor-pointer transition-all focus:border-ult-brand"
              >
                <option value="id">مرتب‌سازی: جدیدترین</option>
                <option value="name">مرتب‌سازی: الفبا (نام)</option>
                <option value="debt">مرتب‌سازی: بیشترین بدهی</option>
                <option value="credit">مرتب‌سازی: بیشترین اعتبار</option>
              </select>
            </div>
          </div>
        </div>

        {/* Desktop Data Grid Table View */}
        <div className="hidden md:block overflow-hidden rounded-2xl border border-ult-border bg-ult-card shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right text-xs">
              <thead>
                <tr className="border-b border-ult-border bg-ult-header text-ult-text-secondary font-black">
                  <th className="p-4">شناسه / مشتری</th>
                  <th className="p-4">خطوط تماس</th>
                  <th className="p-4">تراز بدهکاری</th>
                  <th className="p-4">سقف اعتبار کارگاه</th>
                  <th className="p-4">نشانی بارنامه</th>
                  <th className="p-4 text-center">وضعیت پرونده</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ult-border-light">
                {filteredRecords.map((item) => (
                  <tr key={item.virtualUniqueKey} className="hover:bg-ult-header/40 transition-colors">
                    <td className="p-4">
                      <div className="font-black text-sm text-ult-text-primary">{item.fullname}</div>
                      <div className="mt-1 text-[10px] text-ult-text-muted font-mono">
                        ID: #{item.id} • منبع: {item.origin || 'نامشخص'}
                      </div>
                    </td>
                    <td className="p-4 font-mono">
                      <div className="text-ult-text-primary">{item.mainPhone}</div>
                      {item.parsedPhones.length > 0 && (
                        <div className="mt-1 text-[10px] text-ult-text-muted">
                          {item.parsedPhones.join(' | ')}
                        </div>
                      )}
                    </td>
                    <td className="p-4 font-mono font-bold text-sm">
                      <span className={item.debt > 0 ? 'text-ult-error' : 'text-ult-text-muted'}>
                        {(item.debt || 0).toLocaleString('fa-IR')} ریال
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold text-sm text-ult-success">
                      {item.credit > 0 ? `${item.credit.toLocaleString('fa-IR')} ریال` : '۰'}
                    </td>
                    <td className="p-4 max-w-xs truncate text-ult-text-secondary" title={item.address}>
                      {item.address || 'ثبت نشده'}
                    </td>
                    <td className="p-4 text-center">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Layout Fallback Cards (Collapsible Accordion) */}
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {filteredRecords.map((item) => {
            const isExpanded = !!expandedCardIds[item.virtualUniqueKey];
            return (
              <div
                key={item.virtualUniqueKey}
                className="rounded-2xl border border-ult-border bg-ult-card shadow-md transition-all duration-200 overflow-hidden"
              >
                {/* 
                  ============================================================
                  FIXED: Use a button for the toggle area (it's clickable for sure)
                  ============================================================
                */}
                <div className="flex items-center justify-between p-4">
                  {/* Left side: clickable area for name & ID */}
                  <button
                    onClick={() => toggleCard(item.virtualUniqueKey)}
                    className="flex-1 text-right focus:outline-none"
                    type="button"
                  >
                    <h3 className="font-black text-base text-ult-text-primary">{item.fullname}</h3>
                    <span className="text-[10px] font-mono text-ult-text-muted block mt-0.5">
                      شناسه دفتری: #{item.id}
                    </span>
                  </button>

                  {/* Right side: Call button, Status, Expand toggle */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* 📞 Call Button - stops propagation so it doesn't expand */}
                    <a
                      href={`tel:${item.mainPhone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-ult-brand/10 text-ult-brand hover:bg-ult-brand/20 transition"
                      title="تماس با مشتری"
                    >
                      📞
                    </a>
                    <StatusBadge status={item.status} />
                    {/* Expand arrow - also triggers toggle */}
                    <button
                      onClick={() => toggleCard(item.virtualUniqueKey)}
                      className="text-ult-text-muted text-sm hover:text-ult-text-primary transition"
                      type="button"
                      aria-label={isExpanded ? 'بستن' : 'باز کردن'}
                    >
                      {isExpanded ? '▲' : '▼'}
                    </button>
                  </div>
                </div>

                {/* Collapsible Content Section Panel */}
                <div
                  className={`transition-all duration-300 ease-in-out ${
                    isExpanded
                      ? 'max-h-[600px] border-t border-ult-border-light p-4 space-y-4'
                      : 'max-h-0 opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-ult-text-muted block text-[10px]">تلفن همراه اصلی</span>
                      <span className="font-mono font-bold text-ult-text-primary">
                        {item.mainPhone}
                      </span>
                    </div>
                    <div>
                      <span className="text-ult-text-muted block text-[10px]">منبع جذب</span>
                      <span className="font-mono tracking-wide text-ult-text-secondary">
                        {item.origin || 'نامشخص'}
                      </span>
                    </div>
                    <div className="border-t border-ult-border-light pt-2">
                      <span className="text-ult-text-muted block text-[10px]">بدهکاری جاری</span>
                      <span
                        className={`font-mono font-bold ${
                          item.debt > 0 ? 'text-ult-error' : 'text-ult-text-muted'
                        }`}
                      >
                        {(item.debt || 0).toLocaleString('fa-IR')} ریال
                      </span>
                    </div>
                    <div className="border-t border-ult-border-light pt-2">
                      <span className="text-ult-text-muted block text-[10px]">سقف اعتبار دفتری</span>
                      <span className="font-mono font-bold text-ult-success">
                        {(item.credit || 0).toLocaleString('fa-IR')} ریال
                      </span>
                    </div>
                  </div>

                  {item.parsedPhones.length > 0 && (
                    <div className="rounded-xl bg-ult-bg p-2.5 border border-ult-border-light text-xs font-mono text-ult-text-secondary">
                      <span className="text-[10px] text-ult-text-muted block mb-1">
                        خطوط فرعی متصل:
                      </span>
                      {item.parsedPhones.join(' | ')}
                    </div>
                  )}

                  {item.address && (
                    <div className="rounded-xl bg-ult-bg p-3 border border-ult-border-light text-xs text-ult-text-secondary leading-relaxed">
                      <span className="text-[10px] text-ult-text-muted block mb-1">
                        نشانی تخلیه بارنامه:
                      </span>
                      {item.address}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-ult-border-light pt-3 mt-2">
                    <button className="rounded-lg bg-ult-error/10 px-3 py-1.5 text-xs font-bold text-ult-error hover:bg-ult-error/20 transition">
                      🗑️ حذف
                    </button>
                    <button className="rounded-lg bg-ult-brand/10 px-3 py-1.5 text-xs font-bold text-ult-brand hover:bg-ult-brand/20 transition">
                      ✏️ ویرایش
                    </button>
                    <button className="rounded-lg bg-ult-warning/10 px-3 py-1.5 text-xs font-bold text-ult-warning hover:bg-ult-warning/20 transition">
                      💬 نظرات
                    </button>
                    <button className="rounded-lg bg-ult-success/10 px-3 py-1.5 text-xs font-bold text-ult-success hover:bg-ult-success/20 transition">
                      📄 فاکتورها
                    </button>
                    <button className="rounded-lg bg-ult-bg border border-ult-border px-3 py-1.5 text-xs font-bold text-ult-text-secondary hover:bg-ult-header/20 transition">
                      📜 تاریخچه کامل
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredRecords.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ult-border p-12 text-center text-sm text-ult-text-muted">
            هیچ پرونده کاربری مطابق فیلترهای اعمال شده یافت نشد.
          </div>
        )}
      </div>
    </div>
  );
}

/* Internal Dynamic Status Pill Component */
function StatusBadge({ status }: { status: 'active' | 'inactive' | 'suspended' }) {
  const meta = {
    active: { text: 'فعال مجاز', style: 'border-ult-success/20 bg-ult-success-bg text-ult-success' },
    inactive: { text: 'غیرفعال موقت', style: 'border-ult-warning/20 bg-ult-warning-bg text-ult-warning' },
    suspended: { text: 'حساب مسدود', style: 'border-ult-error/20 bg-ult-error-bg text-ult-error' },
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-black tracking-wide ${meta[status].style}`}
    >
      {meta[status].text}
    </span>
  );
}