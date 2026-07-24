'use client';

import React, { useState } from 'react';
import { apiUrl } from '@/lib/config'; // adjust if needed

interface BankingAccount {
  account_name: string;
  account_number: string;
  bank_name: string;
  liquidity: number | '';
  isDefault: boolean;
  isActive: boolean;
  notes: string;
}

interface BankingCreateProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function BankingCreate({ onSuccess, onCancel }: BankingCreateProps) {
  const [formData, setFormData] = useState<BankingAccount>({
    account_name: '',
    account_number: '',
    bank_name: '',
    liquidity: '',
    isDefault: false,
    isActive: true,
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ---------- Handlers ----------
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : name === 'liquidity'
          ? value === '' ? '' : Number(value)
          : value,
    }));
  };

  // ---------- Submit ----------
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!formData.account_name.trim()) {
      setMessage({ type: 'error', text: 'لطفاً نام باکس را وارد کنید.' });
      setLoading(false);
      return;
    }

    if (!formData.bank_name.trim()) {
      setMessage({ type: 'error', text: 'لطفاً نام بانک/عنوان باکس را وارد کنید.' });
      setLoading(false);
      return;
    }

    // Build payload for generic create.php
    const payload = {
      tableName: 'banking_account',
      data: {
        account_name: formData.account_name.trim(),
        account_number: formData.account_number.trim(),
        bank_name: formData.bank_name.trim(),
        liquidity: formData.liquidity || 0,
        isDefault: formData.isDefault ? 1 : 0,
        isActive: formData.isActive ? 1 : 0,
        notes: formData.notes.trim(),
        client_id: 1
      },
    };

    try {
      const response = await fetch(apiUrl('/CRUD/create.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.status === 'success') {
        setMessage({ type: 'success', text: 'باکس مالی با موفقیت ایجاد شد.' });
        // Reset form
        setFormData({
          account_name: '',
          account_number: '',
          bank_name: '',
          liquidity: '',
          isDefault: false,
          isActive: true,
          notes: '',
        });
        onSuccess?.();
      } else {
        setMessage({ type: 'error', text: data.message || 'خطا در ایجاد باکس مالی.' });
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="max-w-4xl mx-auto p-4 sm:p-6 bg-ult-card rounded-2xl border border-ult-border shadow-xl">
      <h2 className="text-xl font-bold text-ult-brand mb-6">ایجاد باکس مالی جدید</h2>

      {message && (
        <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. اطلاعات پایه */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">اطلاعات پایه</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">
                نام باکس <span className="text-ult-error">*</span>
              </label>
              <input
                type="text"
                name="account_name"
                value={formData.account_name}
                onChange={handleChange}
                required
                placeholder="مثلاً: باکس نقدی اصلی"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">
                عنوان بانک/باکس <span className="text-ult-error">*</span>
              </label>
              <input
                type="text"
                name="bank_name"
                value={formData.bank_name}
                onChange={handleChange}
                required
                placeholder="مثلاً: گاوصندوق، باکس صندوق، ملت"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
              />
            </div>
          </div>
        </div>

        {/* 2. جزئیات حساب */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">جزئیات حساب</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">شماره حساب / شناسه</label>
              <input
                type="text"
                name="account_number"
                value={formData.account_number}
                onChange={handleChange}
                placeholder="در صورت نیاز"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">موجودی اولیه</label>
              <input
                type="number"
                name="liquidity"
                value={formData.liquidity}
                onChange={handleChange}
                placeholder="۰"
                min="0"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
              />
            </div>
          </div>
        </div>

        {/* 3. تنظیمات */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">تنظیمات</h3>
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-sm text-ult-text-secondary">
              <input
                type="checkbox"
                name="isDefault"
                checked={formData.isDefault}
                onChange={handleChange}
                className="accent-ult-brand w-4 h-4"
              />
              باکس پیش‌فرض
            </label>
            <label className="flex items-center gap-2 text-sm text-ult-text-secondary">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="accent-ult-brand w-4 h-4"
              />
              فعال
            </label>
          </div>
        </div>

        {/* 4. توضیحات (اختیاری) */}
        <div>
          <label className="block text-ult-text-secondary text-sm font-bold mb-1">توضیحات (اختیاری)</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            placeholder="یادداشت‌های اضافی درباره این باکس..."
            className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
          />
        </div>

        {/* Submit / Cancel */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? 'در حال ایجاد...' : 'ایجاد باکس مالی'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 bg-ult-border text-ult-text-secondary font-bold rounded-lg hover:bg-ult-border/60 transition"
            >
              انصراف
            </button>
          )}
        </div>
      </form>
    </div>
  );
}