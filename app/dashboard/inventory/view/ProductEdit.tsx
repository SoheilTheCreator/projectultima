'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

interface ProductEditProps {
  product: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductEdit({ product, onClose, onSuccess }: ProductEditProps) {
  const [formData, setFormData] = useState({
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
    discount_price: null as number | null,
    tags: [] as string[],
  });

  const [priceTiers, setPriceTiers] = useState<{ label: string; amount: number }[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Populate form when product changes
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        sku: product.sku || '',
        description: product.description || '',
        category_main: product.category_main || '',
        category_sub: product.category_sub || '',
        unit: product.unit || '',
        physical_stock: product.physical_stock || 0,
        reserved_stock: product.reserved_stock || 0,
        purchase_price: product.purchase_price || 0,
        sale_price: product.sale_price || 0,
        discount_price: product.discount_price ?? null,
        tags: Array.isArray(product.tags) ? product.tags : [],
      });
      setPriceTiers(product.price_tiers || []);
    }
  }, [product]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['physical_stock', 'reserved_stock', 'purchase_price', 'sale_price', 'discount_price'].includes(name)
        ? value === '' ? 0 : Number(value)
        : value,
    }));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = (e.target as HTMLInputElement).value.trim();
      if (val && !formData.tags.includes(val)) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, val] }));
        (e.target as HTMLInputElement).value = '';
      }
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const updatePriceTier = (index: number, field: string, value: string | number) => {
    const newTiers = [...priceTiers];
    newTiers[index] = { ...newTiers[index], [field]: field === 'amount' ? Number(value) || 0 : value };
    setPriceTiers(newTiers);
  };

  const addPriceTier = () => {
    setPriceTiers([...priceTiers, { label: '', amount: 0 }]);
  };

  const removePriceTier = (index: number) => {
    if (priceTiers.length > 1) {
      setPriceTiers(priceTiers.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const payload = {
        ...formData,
        price_tiers: priceTiers.filter(t => t.label.trim() && t.amount > 0),
      };

      // Send update to API (adjust endpoint as needed)
      const res = await axios.post('https://isoyek.com/ULT/API/products/update_product.php', {
        xid: product.XID,
        ...payload,
      });

      if (res.data.status === 'success') {
        setMessage({ type: 'success', text: 'محصول با موفقیت ویرایش شد.' });
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1000);
      } else {
        setMessage({ type: 'error', text: res.data.message || 'خطا در ویرایش محصول.' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-ult-card rounded-2xl border border-ult-border shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-ult-brand">ویرایش محصول</h3>
          <button onClick={onClose} className="text-ult-text-muted hover:text-ult-text-primary">
            <X className="h-6 w-6" />
          </button>
        </div>

        {message && (
          <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">نام محصول *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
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
              />
            </div>
          </div>

          <div>
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">توضیحات</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={2}
              className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">دسته‌بندی اصلی</label>
              <input
                type="text"
                name="category_main"
                value={formData.category_main}
                onChange={handleInputChange}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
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
              />
            </div>
          </div>

          {/* Stock & Prices */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">موجودی فیزیکی</label>
              <input
                type="number"
                name="physical_stock"
                value={formData.physical_stock}
                onChange={handleInputChange}
                min="0"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">موجودی رزرو</label>
              <input
                type="number"
                name="reserved_stock"
                value={formData.reserved_stock}
                onChange={handleInputChange}
                min="0"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">قیمت خرید</label>
              <input
                type="number"
                name="purchase_price"
                value={formData.purchase_price}
                onChange={handleInputChange}
                min="0"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">قیمت فروش</label>
              <input
                type="number"
                name="sale_price"
                value={formData.sale_price}
                onChange={handleInputChange}
                min="0"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">قیمت تخفیف</label>
              <input
                type="number"
                name="discount_price"
                value={formData.discount_price ?? ''}
                onChange={handleInputChange}
                min="0"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">برچسب‌ها</label>
            <div className="flex flex-wrap items-center gap-2 p-2 rounded-lg border border-ult-border bg-ult-bg focus-within:border-ult-brand">
              {formData.tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 bg-ult-brand/20 text-ult-brand px-3 py-1 rounded-full text-xs font-medium">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-ult-error">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                onKeyDown={handleTagKeyDown}
                placeholder="تایپ و Enter..."
                className="flex-1 min-w-[120px] p-1 bg-transparent outline-none text-ult-text-primary text-sm"
              />
            </div>
          </div>

          {/* Price Tiers */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-ult-text-secondary">تیپ‌های قیمتی</span>
              <button type="button" onClick={addPriceTier} className="text-xs text-ult-brand hover:underline">+ افزودن</button>
            </div>
            {priceTiers.map((tier, idx) => (
              <div key={idx} className="flex gap-2 mt-2">
                <input
                  type="text"
                  placeholder="عنوان"
                  value={tier.label}
                  onChange={(e) => updatePriceTier(idx, 'label', e.target.value)}
                  className="flex-1 p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                />
                <input
                  type="number"
                  placeholder="مبلغ"
                  value={tier.amount || ''}
                  onChange={(e) => updatePriceTier(idx, 'amount', e.target.value)}
                  className="w-32 p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                />
                <button type="button" onClick={() => removePriceTier(idx)} className="px-3 py-2 text-ult-error hover:opacity-70">✕</button>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-4 border-t border-ult-border">
            <button type="submit" disabled={loading} className="flex-1 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50">
              {loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
            </button>
            <button type="button" onClick={onClose} className="px-4 py-2 bg-ult-border text-ult-text-secondary rounded-lg hover:bg-ult-border/60 transition">
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}