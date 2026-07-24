'use client';

import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp, X, ArrowUp } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

interface PriceTier {
  label: string;
  amount: number;
}

const MAX_EXTRA_IMAGES = 9;

// ---------- Money Input Component ----------
function MoneyInput({
  value,
  onChange,
  placeholder,
  className,
  label,
}: {
  value: number;
  onChange: (val: number) => void;
  placeholder?: string;
  className?: string;
  label?: string;
}) {
  const [displayValue, setDisplayValue] = useState(value === 0 ? '' : value.toString());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (value === 0) {
      setDisplayValue('');
    } else {
      setDisplayValue(value.toString());
    }
  }, [value]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/,/g, '');
    if (!/^\d*$/.test(raw)) return;
    let cleaned = raw;
    if (cleaned.length > 1 && cleaned.startsWith('0')) {
      cleaned = cleaned.replace(/^0+/, '');
    }
    setDisplayValue(cleaned);
    const num = cleaned === '' ? 0 : Number(cleaned);
    onChange(num);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
      const current = displayValue.replace(/,/g, '');
      if (current === '') return;
      const newVal = current + '000';
      setDisplayValue(newVal);
      onChange(Number(newVal));
    }
  };

  const formatted = value > 0 ? value.toLocaleString('fa-IR') : '';

  return (
    <div className="w-full">
      {label && <label className="block text-ult-text-secondary text-sm font-bold mb-1">{label}</label>}
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm ${className}`}
      />
      {formatted && (
        <div className="text-xs text-ult-text-muted mt-1 text-left">
          <span className="font-mono">{formatted}</span> <span className="text-[10px]">ریال</span>
        </div>
      )}
    </div>
  );
}

export default function CreateProductPage() {
  const router = useRouter();
  const { user } = useAuth();

  // ---------- Debug: log user object ----------
  useEffect(() => {
    console.log('🔍 [CreateProduct] Auth user:', user);
    console.log('🔍 [CreateProduct] client_id:', user?.client_id);
  }, [user]);

  // ---------- Form State ----------
  const [formData, setFormData] = useState({
    name: 'محصول تستی',
    sku: 'TEST-001',
    description: 'این یک محصول تستی است',
    category_main: 'الکترونیک',
    category_sub: 'گوشی',
    unit: 'عدد',
    physical_stock: 100,
    reserved_stock: 10,
    purchase_price: 2500000,
    sale_price: 5000000,
    discount_price: 4500000,
    tags: ['test', 'rest', 'fuck'],
  });

  const [priceTiers, setPriceTiers] = useState<PriceTier[]>([
    { label: 'خرده', amount: 5000000 },
    { label: 'عمده', amount: 4500000 },
  ]);

  const [mainImage, setMainImage] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [extraImages, setExtraImages] = useState<File[]>([]);
  const [extraPreviews, setExtraPreviews] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [sections, setSections] = useState({
    essential: true,
    physical: false,
    pricing: false,
    images: false,
    seo: false,
  });

  const mainInputRef = useRef<HTMLInputElement>(null);
  const extraInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSection = (key: keyof typeof sections) => {
    if (key === 'essential') return;
    setSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['physical_stock', 'reserved_stock'].includes(name)
        ? value === '' ? 0 : Number(value)
        : value,
    }));
  };

  const handleMoneyChange = (field: 'purchase_price' | 'sale_price' | 'discount_price', val: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: val === 0 ? null : val,
    }));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = tagInput.trim();
      if (val && !formData.tags.includes(val)) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, val] }));
        setTagInput('');
      }
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const addPriceTier = () => {
    setPriceTiers([...priceTiers, { label: '', amount: 0 }]);
  };

  const removePriceTier = (index: number) => {
    if (priceTiers.length > 1) {
      setPriceTiers(priceTiers.filter((_, i) => i !== index));
    }
  };

  const updatePriceTier = (index: number, field: keyof PriceTier, value: string | number) => {
    const newTiers = [...priceTiers];
    newTiers[index] = { ...newTiers[index], [field]: field === 'amount' ? Number(value) || 0 : value };
    setPriceTiers(newTiers);
  };

  const compressImage = (file: File, maxWidth = 800, maxHeight = 800, quality = 0.7): Promise<File> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error('Compression failed: blob is null'));
              return;
            }
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          }, file.type, quality);
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  const handleMainImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImage(file);
        setMainImage(compressed);
        setMainImagePreview(URL.createObjectURL(compressed));
      } catch {
        setMainImage(file);
        setMainImagePreview(URL.createObjectURL(file));
      }
    }
  };

  const handleExtraImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const fileArray = Array.from(files);
    const limited = fileArray.slice(0, MAX_EXTRA_IMAGES);
    if (fileArray.length > MAX_EXTRA_IMAGES) {
      setMessage({ type: 'error', text: `حداکثر ${MAX_EXTRA_IMAGES} تصویر اضافی مجاز است.` });
    }
    try {
      const compressed = await Promise.all(limited.map(f => compressImage(f)));
      setExtraImages(compressed);
      setExtraPreviews(compressed.map(f => URL.createObjectURL(f)));
    } catch {
      setExtraImages(limited);
      setExtraPreviews(limited.map(f => URL.createObjectURL(f)));
    }
    if (extraInputRef.current) extraInputRef.current.value = '';
  };

  const removeExtraImage = (index: number) => {
    setExtraImages(prev => prev.filter((_, i) => i !== index));
    setExtraPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // ---------- Submit ----------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!formData.name.trim()) {
      setMessage({ type: 'error', text: 'نام محصول الزامی است.' });
      setLoading(false);
      return;
    }

    console.log('📤 [CreateProduct] Sending client_id:', user?.client_id);
    console.log('📤 [CreateProduct] Full user object:', user);

    if (user?.client_id === undefined || user?.client_id === null) {
      setMessage({
        type: 'error',
        text: 'خطا: کاربر بدون client_id. لطفاً دوباره وارد شوید.',
      });
      setLoading(false);
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append('client_id', String(user.client_id));

    for (const [key, value] of Object.entries(formData)) {
      if (key === 'tags') {
        formDataToSend.append('tags', JSON.stringify(value));
      } else if (value !== null && value !== undefined) {
        if (key === 'discount_price') {
          formDataToSend.append(key, value === null ? '' : String(value));
        } else {
          formDataToSend.append(key, String(value));
        }
      }
    }

    const validTiers = priceTiers.filter(t => t.label.trim() && t.amount > 0);
    formDataToSend.append('price_tiers', JSON.stringify(validTiers));

    if (mainImage) formDataToSend.append('main_image', mainImage);
    extraImages.forEach(file => formDataToSend.append('extra_images[]', file));

    console.log('📤 [CreateProduct] FormData keys:');
    for (const [key, val] of formDataToSend.entries()) {
      console.log(`  ${key}: ${val instanceof File ? val.name : val}`);
    }

    try {
      const res = await axios.post(
        'https://isoyek.com/ULT/API/products/create_product.php',
        formDataToSend,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      console.log('📥 [CreateProduct] Response:', res.data);

      if (res.data.status === 'success') {
        setMessage({
          type: 'success',
          text: `✅ محصول با موفقیت ثبت شد. XID: ${res.data.xid}`
        });
        setFormData({
          name: '',
          sku: '',
          description: '',
          category_main: '',
          category_sub: '',
          unit: '',
          physical_stock: 0,
          reserved_stock: 0,
          purchase_price: 0,
          sale_price: 0,
          discount_price: 0,
          tags: [],
        });
        setPriceTiers([{ label: '', amount: 0 }]);
        setMainImage(null);
        setMainImagePreview(null);
        setExtraImages([]);
        setExtraPreviews([]);
        setTagInput('');
        if (mainInputRef.current) mainInputRef.current.value = '';
        if (extraInputRef.current) extraInputRef.current.value = '';
      } else {
        setMessage({ type: 'error', text: res.data.message || 'خطا در ثبت محصول.' });
      }
    } catch (err) {
      console.error('❌ [CreateProduct] Error:', err);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setLoading(false);
    }
  };

  const SectionHeader = ({ title, isOpen, onToggle }: { title: string; isOpen: boolean; onToggle: () => void }) => (
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between py-3 px-4 bg-ult-bg/40 hover:bg-ult-bg/60 rounded-xl border border-ult-border/50 transition-all"
    >
      <span className="text-sm font-bold text-ult-text-secondary">{title}</span>
      {isOpen ? <ChevronUp className="w-4 h-4 text-ult-text-muted" /> : <ChevronDown className="w-4 h-4 text-ult-text-muted" />}
    </button>
  );

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-ult-card rounded-2xl border border-ult-border shadow-xl" dir="rtl">
      <h2 className="text-xl font-bold text-ult-brand mb-6">ایجاد محصول جدید</h2>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        {/* ===== SECTION 1: ESSENTIAL ===== */}
        <div>
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">اطلاعات ضروری</h3>
          <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-ult-text-secondary text-sm font-bold mb-1">
                  نام محصول <span className="text-ult-error">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                  placeholder="مثلاً: گوشی موبایل"
                />
              </div>
              <div>
                <label className="block text-ult-text-secondary text-sm font-bold mb-1">SKU</label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                  className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                  placeholder="کد شناسایی محصول"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">توضیحات (اختیاری)</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={2}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                placeholder="توضیحات مختصر محصول..."
              />
            </div>
          </div>
        </div>

        {/* ===== SECTION 2: PHYSICAL DETAILS ===== */}
        <div>
          <SectionHeader
            title="جزئیات فیزیکی"
            isOpen={sections.physical}
            onToggle={() => toggleSection('physical')}
          />
          {sections.physical && (
            <div className="mt-3 bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">دسته‌بندی اصلی</label>
                  <input
                    type="text"
                    name="category_main"
                    value={formData.category_main}
                    onChange={handleInputChange}
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="مثلاً: الکترونیک"
                  />
                </div>
                <div>
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">زیردسته</label>
                  <input
                    type="text"
                    name="category_sub"
                    value={formData.category_sub}
                    onChange={handleInputChange}
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="مثلاً: گوشی"
                  />
                </div>
                <div>
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">واحد</label>
                  <input
                    type="text"
                    name="unit"
                    value={formData.unit}
                    onChange={handleInputChange}
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="عدد، کیلوگرم، متر..."
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ===== SECTION 3: PRICING & STOCK ===== */}
        <div>
          <SectionHeader
            title="قیمت و موجودی"
            isOpen={sections.pricing}
            onToggle={() => toggleSection('pricing')}
          />
          {sections.pricing && (
            <div className="mt-3 bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">موجودی فیزیکی</label>
                  <input
                    type="number"
                    name="physical_stock"
                    value={formData.physical_stock}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="۰"
                  />
                </div>
                <div>
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">موجودی رزرو شده</label>
                  <input
                    type="number"
                    name="reserved_stock"
                    value={formData.reserved_stock}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="۰"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                <MoneyInput
                  label="قیمت خرید"
                  value={formData.purchase_price}
                  onChange={(val) => handleMoneyChange('purchase_price', val)}
                  placeholder="۰"
                />
                <MoneyInput
                  label="قیمت فروش"
                  value={formData.sale_price}
                  onChange={(val) => handleMoneyChange('sale_price', val)}
                  placeholder="۰"
                />
                <MoneyInput
                  label="قیمت تخفیف‌خورده"
                  value={formData.discount_price || 0}
                  onChange={(val) => handleMoneyChange('discount_price', val)}
                  placeholder="۰"
                />
              </div>

              <div className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-ult-text-secondary">تیپ‌های قیمتی (اختیاری)</span>
                  <button
                    type="button"
                    onClick={addPriceTier}
                    className="text-xs text-ult-brand hover:underline"
                  >
                    + افزودن تیپ
                  </button>
                </div>
                {priceTiers.map((tier, idx) => (
                  <div key={idx} className="flex gap-2 mt-2 items-end">
                    <input
                      type="text"
                      placeholder="عنوان (مثلاً: خرده، عمده)"
                      value={tier.label}
                      onChange={(e) => updatePriceTier(idx, 'label', e.target.value)}
                      className="flex-1 p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    />
                    <MoneyInput
                      value={tier.amount}
                      onChange={(val) => updatePriceTier(idx, 'amount', val)}
                      placeholder="مبلغ"
                      className="w-32"
                    />
                    <button
                      type="button"
                      onClick={() => removePriceTier(idx)}
                      className="px-3 py-2 text-ult-error hover:opacity-70 transition"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <label className="block text-ult-text-secondary text-sm font-bold mb-1">برچسب‌ها (اختیاری)</label>
                <div className="flex flex-wrap items-center gap-2 p-2 rounded-lg border border-ult-border bg-ult-bg focus-within:border-ult-brand transition-colors">
                  {formData.tags.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 bg-ult-brand/20 text-ult-brand px-3 py-1 rounded-full text-xs font-medium">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} className="hover:text-ult-error transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    placeholder="تایپ کنید و Enter بزنید..."
                    className="flex-1 min-w-[120px] p-1 bg-transparent outline-none text-ult-text-primary text-sm"
                  />
                </div>
                <div className="text-[10px] text-ult-text-muted mt-1">برای اضافه کردن برچسب، Enter بزنید</div>
              </div>
            </div>
          )}
        </div>

        {/* ===== SECTION 4: IMAGES ===== */}
        <div>
          <SectionHeader
            title={`تصاویر (اصلی + حداکثر ${MAX_EXTRA_IMAGES} اضافی)`}
            isOpen={sections.images}
            onToggle={() => toggleSection('images')}
          />
          {sections.images && (
            <div className="mt-3 bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
              <div>
                <label className="block text-ult-text-secondary text-sm font-bold mb-1">تصویر اصلی</label>
                <input
                  ref={mainInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageChange}
                  className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                />
                {mainImagePreview && (
                  <div className="mt-2">
                    <img src={mainImagePreview} alt="پیش‌نمایش اصلی" className="w-32 h-32 object-cover rounded-lg border border-ult-border" />
                  </div>
                )}
              </div>

              <div className="mt-4">
                <label className="block text-ult-text-secondary text-sm font-bold mb-1">تصاویر اضافی</label>
                <input
                  ref={extraInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleExtraImagesChange}
                  className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                />
                {extraPreviews.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {extraPreviews.map((url, idx) => (
                      <div key={idx} className="relative group">
                        <img src={url} alt={`اضافی ${idx + 1}`} className="w-full h-24 object-cover rounded-lg border border-ult-border" />
                        <button
                          type="button"
                          onClick={() => removeExtraImage(idx)}
                          className="absolute top-1 right-1 bg-ult-error/80 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-ult-error transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ===== SECTION 5: SEO (optional) ===== */}
        <div>
          <SectionHeader
            title="سئو (اختیاری)"
            isOpen={sections.seo}
            onToggle={() => toggleSection('seo')}
          />
          {sections.seo && (
            <div className="mt-3 bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">عنوان سئو (Meta Title)</label>
                  <input
                    type="text"
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="عنوان صفحه برای موتورهای جستجو"
                  />
                </div>
                <div>
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">توضیحات سئو (Meta Description)</label>
                  <textarea
                    rows={2}
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="توضیحات کوتاه برای موتورهای جستجو"
                  />
                </div>
                <div>
                  <label className="block text-ult-text-secondary text-sm font-bold mb-1">اسلاگ (Slug)</label>
                  <input
                    type="text"
                    className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    placeholder="مثلاً: محصول-نمونه"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ===== MESSAGE + ACTIONS ===== */}
        {message && (
          <div className={`p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-ult-success/10 border border-ult-success/30'
              : 'bg-ult-error/10 border border-ult-error/30'
          }`}>
            <div className={`text-sm font-medium ${
              message.type === 'success' ? 'text-ult-success' : 'text-ult-error'
            }`}>
              {message.text}
            </div>
            {message.type === 'success' && (
              <div className="flex flex-wrap gap-4 mt-3 pt-3 border-t border-ult-border/20">
                <button
                  type="button"
                  onClick={() => router.push('/dashboard/inventory/view')}
                  className="text-xs text-ult-brand hover:underline font-medium"
                >
                  📋 رفتن به لیست محصولات
                </button>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="text-xs text-ult-text-muted hover:text-ult-brand transition font-medium"
                >
                  ⬆ رفتن به بالا
                </button>
              </div>
            )}
          </div>
        )}

        {/* ===== SUBMIT ===== */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-ult-border">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? 'در حال ثبت...' : 'ایجاد محصول'}
          </button>
        </div>
      </form>

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 left-8 z-50 p-3 bg-ult-brand text-ult-text-primary rounded-full shadow-lg hover:opacity-90 transition-all duration-200 hover:scale-105"
          aria-label="بازگشت به بالا"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}