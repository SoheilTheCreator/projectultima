'use client';

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';

interface Product {
  XID: string;
  name: string;
  sku: string;
  sale_price: number;
  purchase_price: number;
  physical_stock: number;
  tags: string | string[]; // could be JSON string or array
}

export default function PriceUpdatePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'sale_price' | 'purchase_price' | 'stock'>('name');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Selected products (XIDs)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Update parameters
  const [updateType, setUpdateType] = useState<'percentage' | 'fixed'>('percentage');
  const [updateValue, setUpdateValue] = useState<number>(10);
  const [priceField, setPriceField] = useState<'sale_price' | 'purchase_price'>('sale_price');

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'products',
          limit: 'all'
        });
        const data = Array.isArray(res.data?.data) ? res.data.data : [];
        setProducts(data);
      } catch (err: any) {
        console.error(err);
        setError('خطا در دریافت محصولات');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Extract unique tags from all products
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    products.forEach(p => {
      let tags: string[] = [];
      try {
        if (typeof p.tags === 'string') {
          tags = JSON.parse(p.tags);
        } else if (Array.isArray(p.tags)) {
          tags = p.tags;
        }
      } catch { /* ignore */ }
      tags.forEach(t => tagSet.add(t));
    });
    return Array.from(tagSet).sort();
  }, [products]);

  // Filtering & sorting
  const filteredProducts = useMemo(() => {
    let filtered = products.filter(p => {
      // Search filter
      const name = p.name?.toLowerCase() || '';
      const sku = p.sku?.toLowerCase() || '';
      const term = searchTerm.toLowerCase();
      const matchesSearch = name.includes(term) || sku.includes(term);
      if (!matchesSearch) return false;

      // Tag filter
      if (selectedTag) {
        let tags: string[] = [];
        try {
          if (typeof p.tags === 'string') {
            tags = JSON.parse(p.tags);
          } else if (Array.isArray(p.tags)) {
            tags = p.tags;
          }
        } catch { /* ignore */ }
        if (!tags.includes(selectedTag)) return false;
      }
      return true;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'sale_price') return (b.sale_price || 0) - (a.sale_price || 0);
      if (sortBy === 'purchase_price') return (b.purchase_price || 0) - (a.purchase_price || 0);
      if (sortBy === 'stock') return (b.physical_stock || 0) - (a.physical_stock || 0);
      return 0;
    });
    return filtered;
  }, [products, searchTerm, sortBy, selectedTag]);

  // Toggle selection for a single product
  const toggleSelect = (xid: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(xid)) newSet.delete(xid);
    else newSet.add(xid);
    setSelectedIds(newSet);
  };

  // Toggle select all filtered products
  const toggleSelectAll = () => {
    const filteredXIDs = filteredProducts.map(p => p.XID);
    const allSelected = filteredXIDs.every(xid => selectedIds.has(xid));
    if (allSelected) {
      // Unselect all filtered
      const newSet = new Set(selectedIds);
      filteredXIDs.forEach(xid => newSet.delete(xid));
      setSelectedIds(newSet);
    } else {
      // Select all filtered
      const newSet = new Set(selectedIds);
      filteredXIDs.forEach(xid => newSet.add(xid));
      setSelectedIds(newSet);
    }
  };

  // Submit update
  const handleSubmit = async () => {
    if (selectedIds.size === 0) {
      setMessage({ type: 'error', text: 'حداقل یک محصول را انتخاب کنید.' });
      return;
    }
    if (!updateValue || updateValue <= 0) {
      setMessage({ type: 'error', text: 'مقدار معتبر وارد کنید.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);
    try {
      const payload = {
        product_ids: Array.from(selectedIds),
        update_type: updateType,
        value: updateValue,
        price_field: priceField
      };
      const res = await axios.post(apiUrl('/products/update_prices.php'), payload);
      if (res.data.status === 'success') {
        setMessage({ type: 'success', text: res.data.message });
        // Refresh products
        const refreshRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'products',
          limit: 'all'
        });
        setProducts(refreshRes.data.data || []);
        setSelectedIds(new Set());
      } else {
        setMessage({ type: 'error', text: res.data.message || 'خطا در بروزرسانی' });
      }
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: 'خطا در ارتباط با سرور' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-ult-brand">در حال بارگذاری محصولات...</div>;
  if (error) return <div className="p-8 text-center text-ult-error">{error}</div>;

  return (
    <div dir="rtl" className="min-h-screen bg-ult-bg p-4 sm:p-6 text-ult-text-primary pb-32">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-ult-brand mb-6">بروزرسانی قیمت محصولات</h1>

        {message && (
          <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
            {message.text}
          </div>
        )}

        {/* Search, Sort, and Tag Filter */}
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              placeholder="جستجو بر اساس نام یا SKU..."
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 p-3 rounded-xl border border-ult-border bg-ult-card shadow-sm outline-none focus:border-ult-brand"
            />
            <select
              onChange={(e) => setSortBy(e.target.value as any)}
              className="p-3 rounded-xl border border-ult-border bg-ult-card shadow-sm outline-none focus:border-ult-brand"
            >
              <option value="name">مرتب‌سازی: الفبا</option>
              <option value="sale_price">مرتب‌سازی: قیمت فروش</option>
              <option value="purchase_price">مرتب‌سازی: قیمت خرید</option>
              <option value="stock">مرتب‌سازی: موجودی</option>
            </select>
          </div>

          {/* Tag chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-ult-text-secondary">فیلتر برچسب:</span>
            <button
              onClick={() => setSelectedTag(null)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                selectedTag === null
                  ? 'bg-ult-brand text-ult-text-primary'
                  : 'bg-ult-border text-ult-text-muted hover:bg-ult-border/60'
              }`}
            >
              همه
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                  selectedTag === tag
                    ? 'bg-ult-brand text-ult-text-primary'
                    : 'bg-ult-border text-ult-text-muted hover:bg-ult-border/60'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Product Table */}
        <div className="rounded-2xl border border-ult-border bg-ult-card shadow-xl overflow-hidden">
          <table className="w-full text-right text-xs">
            <thead className="bg-ult-header text-ult-text-secondary border-b border-ult-border font-black">
              <tr>
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    checked={filteredProducts.length > 0 && filteredProducts.every(p => selectedIds.has(p.XID))}
                    onChange={toggleSelectAll}
                    className="accent-ult-brand"
                  />
                </th>
                <th className="p-4">محصول / SKU</th>
                <th className="p-4">موجودی</th>
                <th className="p-4">قیمت فروش</th>
                <th className="p-4">قیمت خرید</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ult-border-light">
              {filteredProducts.map((product) => (
                <tr key={product.XID} className="hover:bg-ult-header/40 transition-colors">
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(product.XID)}
                      onChange={() => toggleSelect(product.XID)}
                      className="accent-ult-brand"
                    />
                  </td>
                  <td className="p-4">
                    <div className="font-bold">{product.name || 'نامشخص'}</div>
                    <div className="text-[10px] text-ult-text-muted font-mono">{product.sku || 'N/A'}</div>
                  </td>
                  <td className="p-4 font-mono">{product.physical_stock || 0}</td>
                  <td className="p-4 font-mono font-bold text-ult-brand">
                    {(product.sale_price || 0).toLocaleString()}
                  </td>
                  <td className="p-4 font-mono">
                    {(product.purchase_price || 0).toLocaleString()}
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-ult-text-muted">
                    محصولی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sticky Controller at bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-ult-card border-t border-ult-border p-4 shadow-xl z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-bold">{selectedIds.size}</span>
            <span>محصول انتخاب شده</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm whitespace-nowrap">نوع:</label>
              <select
                value={updateType}
                onChange={(e) => setUpdateType(e.target.value as any)}
                className="p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              >
                <option value="percentage">درصد</option>
                <option value="fixed">مبلغ ثابت</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm whitespace-nowrap">مقدار:</label>
              <input
                type="number"
                value={updateValue}
                onChange={(e) => setUpdateValue(Number(e.target.value))}
                min="0"
                step="0.01"
                className="w-24 p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm whitespace-nowrap">قیمت:</label>
              <select
                value={priceField}
                onChange={(e) => setPriceField(e.target.value as any)}
                className="p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              >
                <option value="sale_price">فروش</option>
                <option value="purchase_price">خرید</option>
              </select>
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting || selectedIds.size === 0}
              className="px-6 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              {submitting ? 'در حال بروزرسانی...' : 'اعمال تغییرات'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}