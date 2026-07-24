'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';

interface CustomerFormData {
  fullname: string;
  MainPhone: string;
  sidePhones: string[];
  tags: string[];
  address: string;
  origin: string;
  status: string;
  credit: number;
  debt: number;
  password: string;
}

export default function CustomerCreate() {
  const [formData, setFormData] = useState<CustomerFormData>({
    fullname: '',
    MainPhone: '',
    sidePhones: [],
    tags: [],
    address: '',
    origin: '',
    status: 'active',
    credit: 0,
    debt: 0,
    password: '',
  });

  const [tagInput, setTagInput] = useState('');
  const [sidePhoneInput, setSidePhoneInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const addTag = () => {
    const value = tagInput.trim();
    if (value && !formData.tags.includes(value)) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, value] }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tagToRemove) }));
  };

  const addSidePhone = () => {
    const value = sidePhoneInput.trim();
    if (value && !formData.sidePhones.includes(value)) {
      setFormData((prev) => ({ ...prev, sidePhones: [...prev.sidePhones, value] }));
      setSidePhoneInput('');
    }
  };

  const removeSidePhone = (phoneToRemove: string) => {
    setFormData((prev) => ({ ...prev, sidePhones: prev.sidePhones.filter((p) => p !== phoneToRemove) }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'credit' || name === 'debt' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await axios.post(apiUrl('/CRUD/create.php'), {
        tableName: 'customers',
        data: {
          ...formData,
          client_id: 1, // <-- هاردکد شد تا خطای کلید خارجی (foreign key) برطرف شود
          sidePhones: JSON.stringify(formData.sidePhones),
          tags: JSON.stringify(formData.tags),
        },
      });

      if (response.data.status === 'success') {
        setMessage({ type: 'success', text: 'حساب تجاری مشتری با موفقیت افتتاح شد.' });
        setFormData({
          fullname: '',
          MainPhone: '',
          sidePhones: [],
          tags: [],
          address: '',
          origin: '',
          status: 'active',
          credit: 0,
          debt: 0,
          password: '',
        });
      } else {
        setMessage({ type: 'error', text: response.data.message || 'خطا در ثبت اطلاعات' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'خطای سرور' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-ult-bg p-3 sm:p-6 md:p-12 font-sans antialiased text-ult-text-primary">
      <div className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-2xl md:rounded-3xl border border-ult-border bg-ult-card shadow-2xl">
          <div className="border-b border-ult-border bg-ult-header p-5 sm:p-8">
            <h2 className="text-base sm:text-lg font-black tracking-tight">پذیرش و تشکیل پرونده کاربری مشتری</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-8">
            {message && (
              <div className={`rounded-xl border p-4 text-xs font-bold ${message.type === 'success' ? 'border-ult-success/30 bg-ult-success-bg text-ult-success' : 'border-ult-error/30 bg-ult-error-bg text-ult-error'}`}>
                {message.text}
              </div>
            )}
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="نام و نام خانوادگی مشتری" required>
                <input type="text" name="fullname" value={formData.fullname} onChange={handleChange} required className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm focus:border-ult-brand outline-none" />
              </Field>
              <Field label="شماره تلفن همراه اصلی" required>
                <input type="tel" name="MainPhone" value={formData.MainPhone} onChange={handleChange} required className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm [direction:ltr] focus:border-ult-brand outline-none" />
              </Field>
              <Field label="رمز عبور" required>
                <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm [direction:ltr] focus:border-ult-brand outline-none" />
              </Field>
            </div>
            <div className="grid gap-5 grid-cols-1 lg:grid-cols-2">
              <Field label="تلفن‌های فرعی (Enter)">
                <div className="flex gap-2">
                  <input type="tel" value={sidePhoneInput} onChange={(e) => setSidePhoneInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSidePhone())} className="flex-1 rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm outline-none" />
                  <button type="button" onClick={addSidePhone} className="rounded-xl bg-ult-brand px-5 text-xs font-black text-ult-bg">افزودن</button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">{formData.sidePhones.map((p) => <Chip key={p} onRemove={() => removeSidePhone(p)} variant="brand">{p}</Chip>)}</div>
              </Field>
              <Field label="برچسب‌ها (Enter)">
                <div className="flex gap-2">
                  <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} className="flex-1 rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm outline-none" />
                  <button type="button" onClick={addTag} className="rounded-xl bg-ult-brand-bg border px-5 text-xs font-bold text-ult-brand">درج تگ</button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">{formData.tags.map((t) => <Chip key={t} onRemove={() => removeTag(t)} variant="neutral">#{t}</Chip>)}</div>
              </Field>
            </div>
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2">
              <Field label="منبع جذب یا آشنایی">
                <input type="text" name="origin" value={formData.origin} onChange={handleChange} className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm outline-none" />
              </Field>
              <Field label="وضعیت جاری پرونده">
                <select name="status" value={formData.status} onChange={handleChange} className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-xs outline-none cursor-pointer">
                  <option value="active">فعال</option>
                  <option value="inactive">غیرفعال</option>
                  <option value="suspended">مسدود</option>
                </select>
              </Field>
            </div>
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2">
              <Field label="سقف اعتبار دفتری (ریال)">
                <input type="number" name="credit" value={formData.credit} onChange={handleChange} className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm outline-none" />
              </Field>
              <Field label="بدهی اولیه (ریال)">
                <input type="number" name="debt" value={formData.debt} onChange={handleChange} className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm outline-none" />
              </Field>
            </div>
            <Field label="نشانی انبار تخلیه">
              <textarea name="address" value={formData.address} onChange={handleChange} rows={2} className="w-full rounded-xl border border-ult-border bg-ult-bg px-4 py-3 text-sm outline-none" />
            </Field>
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-ult-brand py-4 text-sm font-black text-ult-bg shadow-md disabled:opacity-30">
              {loading ? 'در حال ثبت...' : 'افتتاح نهایی پرونده مشتری'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block w-full">
      <span className="mb-2 block text-right text-xs font-bold text-ult-text-secondary">{label} {required && <span className="text-ult-error">*</span>}</span>
      {children}
    </label>
  );
}

function Chip({ children, onRemove, variant }: { children: React.ReactNode; onRemove: () => void; variant: 'brand' | 'neutral' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${variant === 'brand' ? 'border-ult-brand/20 bg-ult-brand-bg text-ult-brand' : 'border-ult-border bg-ult-bg text-ult-text-secondary'}`}>
      {children}
      <button type="button" onClick={onRemove} className="text-xs text-ult-text-muted hover:text-ult-error">×</button>
    </span>
  );
}