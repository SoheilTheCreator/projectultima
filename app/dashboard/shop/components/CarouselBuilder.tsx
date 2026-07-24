'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { apiUrl } from '@/lib/config';
import { ProductGrid } from '@/app/shop/components/ProductGrid';

interface CarouselBuilderProps {
  onClose: () => void;
  onSave: () => void;
  editingCarousel?: any | null;
  selectedProducts?: number[];
  clientId?: number;
}

export function CarouselBuilder({
  onClose,
  onSave,
  editingCarousel = null,
  selectedProducts = [],
  clientId = 1,
}: CarouselBuilderProps) {
  const isEditing = !!editingCarousel;

  // ===== Form state =====
  const [title, setTitle] = useState(editingCarousel?.title || '');
  const [subtitle, setSubtitle] = useState(editingCarousel?.subtitle || '');
  const [selectionType, setSelectionType] = useState<'category' | 'custom'>(
    editingCarousel?.selection_type || 'category'
  );
  const [filterValue, setFilterValue] = useState<any>(
    editingCarousel?.filter_value || { main: '', sub: '' }
  );
  const [autoUpdate, setAutoUpdate] = useState(!!editingCarousel?.auto_update);
  const [isActive, setIsActive] = useState(editingCarousel?.is_active !== false);

  // ===== Product list for custom selection =====
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>(
    editingCarousel?.filter_value?.product_ids || selectedProducts || []
  );

  // ===== Category data =====
  const [categories, setCategories] = useState<string[]>([]);
  const [subCategories, setSubCategories] = useState<string[]>([]);

  // ===== Load products for custom selection =====
  const loadProducts = async () => {
    setLoadingProducts(true);
    try {
      const payload = {
        tableName: 'products',
        idColumn: 'XID',
        page: 1,
        limit: 200,
        include_deleted: 0,
      };
      const res = await fetch(apiUrl('/CRUD/read.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.status === 'success') {
        setAllProducts(json.data);
        // Extract categories
        const cats = json.data.map((p: any) => p.category_main).filter(Boolean);
        const uniqueCats = Array.from(new Set(cats)) as string[];
        setCategories(uniqueCats);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  // ===== When main category changes, update sub-categories =====
  useEffect(() => {
    if (filterValue.main) {
      const subs = allProducts
        .filter((p) => p.category_main === filterValue.main)
        .map((p) => p.category_sub)
        .filter(Boolean);
      const uniqueSubs = Array.from(new Set(subs)) as string[];
      setSubCategories(uniqueSubs);
    } else {
      setSubCategories([]);
    }
  }, [filterValue.main, allProducts]);

  // ===== Load products on mount if in custom mode =====
  useEffect(() => {
    if (selectionType === 'custom') {
      loadProducts();
    }
  }, [selectionType]);

  // ===== Toggle product selection =====
  const toggleProductSelection = (id: number) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  // ===== Handle save =====
  const handleSave = async () => {
    if (!title.trim()) {
      alert('عنوان کاروسل الزامی است.');
      return;
    }

    let filterValuePayload: any = {};

    if (selectionType === 'category') {
      filterValuePayload = {
        main: filterValue.main || null,
        sub: filterValue.sub || null,
      };
    } else {
      filterValuePayload = {
        product_ids: selectedProductIds,
      };
    }

    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      selection_type: selectionType,
      filter_value: filterValuePayload,
      auto_update: autoUpdate ? 1 : 0,
      is_active: isActive ? 1 : 0,
    };

    try {
      let url = apiUrl('/shop/carousels.php?clientId=' + clientId);
      let method = 'POST';
      if (isEditing && editingCarousel?.XID) {
        url = apiUrl(`/shop/carousels.php?id=${editingCarousel.XID}&clientId=${clientId}`);
        method = 'PUT';
      }
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok) {
        onSave();
      } else {
        alert(json.error || 'خطا در ذخیره کاروسل');
      }
    } catch (error) {
      console.error('Error saving carousel:', error);
      alert('خطای شبکه. دوباره تلاش کنید.');
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-3xl max-h-[90vh] rounded-3xl p-6 overflow-y-auto mt-10"
        style={{
          backgroundColor: 'var(--ult-card-bg, #1f0f0f)',
          border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
          boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold" style={{ color: 'var(--ult-text-primary)' }}>
            {isEditing ? 'ویرایش کاروسل' : 'ساخت کاروسل جدید'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 transition hover:bg-white/10"
            style={{ color: 'var(--ult-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <div className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              عنوان <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: تخفیف‌های ویژه"
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>

          {/* Subtitle */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              زیرنویس
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="زیرنویس کاروسل (اختیاری)"
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>

          {/* Selection Type */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              نحوه انتخاب محصولات
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSelectionType('category')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                  selectionType === 'category'
                    ? 'bg-ult-brand text-white'
                    : 'bg-white/5 text-ult-text-secondary hover:bg-white/10'
                }`}
              >
                بر اساس دسته‌بندی
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectionType('custom');
                  loadProducts();
                }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                  selectionType === 'custom'
                    ? 'bg-ult-brand text-white'
                    : 'bg-white/5 text-ult-text-secondary hover:bg-white/10'
                }`}
              >
                انتخاب دستی
              </button>
            </div>
          </div>

          {/* Category selection (if category mode) */}
          {selectionType === 'category' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                  دسته اصلی
                </label>
                <select
                  value={filterValue.main || ''}
                  onChange={(e) => {
                    setFilterValue({ ...filterValue, main: e.target.value, sub: '' });
                  }}
                  className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 appearance-none"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'var(--ult-text-primary)',
                  }}
                >
                  <option value="">همه</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat} style={{ color: '#1e293b' }}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                  زیردسته
                </label>
                <select
                  value={filterValue.sub || ''}
                  onChange={(e) => setFilterValue({ ...filterValue, sub: e.target.value })}
                  className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 appearance-none"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'var(--ult-text-primary)',
                  }}
                  disabled={!filterValue.main}
                >
                  <option value="">همه</option>
                  {subCategories.map((sub) => (
                    <option key={sub} value={sub} style={{ color: '#1e293b' }}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Custom selection (product grid with checkboxes) */}
          {selectionType === 'custom' && (
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
                انتخاب محصولات
              </label>
              {loadingProducts ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent" />
                </div>
              ) : (
                <div className="max-h-64 overflow-y-auto p-2 rounded-2xl bg-white/5 border border-white/10">
                  <ProductGrid
                    products={allProducts}
                    selectable={true}
                    selectedIds={selectedProductIds}
                    onSelect={toggleProductSelection}
                    columns={3}
                    cardClassName="!p-2 !text-xs"
                  />
                </div>
              )}
              <div className="text-xs mt-1" style={{ color: 'var(--ult-text-muted)' }}>
                {selectedProductIds.length} محصول انتخاب شده
              </div>
            </div>
          )}

          {/* Auto update toggle */}
          <div className="flex items-center gap-3 pt-2">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoUpdate}
                onChange={(e) => setAutoUpdate(e.target.checked)}
                className="sr-only peer"
              />
              <div
                className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"
                style={{
                  backgroundColor: autoUpdate ? 'var(--ult-primary)' : 'rgba(255,255,255,0.2)',
                }}
              />
            </label>
            <span className="text-sm" style={{ color: 'var(--ult-text-secondary)' }}>
              بروزرسانی خودکار (محصولات جدید این دسته را هم اضافه کن)
            </span>
          </div>

          {/* Active toggle */}
          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div
                className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"
                style={{
                  backgroundColor: isActive ? 'var(--ult-primary)' : 'rgba(255,255,255,0.2)',
                }}
              />
            </label>
            <span className="text-sm" style={{ color: 'var(--ult-text-secondary)' }}>
              فعال
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSave}
            className="rounded-full px-6 py-2.5 text-sm font-medium transition hover:opacity-80"
            style={{
              backgroundColor: 'var(--ult-primary)',
              color: '#ffffff',
            }}
          >
            {isEditing ? 'ذخیره تغییرات' : 'ایجاد کاروسل'}
          </button>
          <button
            onClick={onClose}
            className="rounded-full px-6 py-2.5 text-sm font-medium transition hover:bg-white/5"
            style={{
              color: 'var(--ult-text-secondary)',
              border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
            }}
          >
            لغو
          </button>
        </div>
      </div>
    </div>
  );
}