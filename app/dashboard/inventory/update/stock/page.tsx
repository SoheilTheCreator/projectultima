'use client';

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';

interface Product {
  XID: string;
  name: string;
  sku: string;
  physical_stock: number;
  reserved_stock: number;
  tags: string | string[];
}

export default function StockUpdatePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'physical_stock' | 'reserved_stock' | 'available'>('name');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Update parameters
  const [action, setAction] = useState<'add_stock' | 'reserve' | 'release'>('add_stock');
  const [value, setValue] = useState<number>(1);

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

  // Extract unique tags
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

  // Filter & sort
  const filteredProducts = useMemo(() => {
    let filtered = products.filter(p => {
      const name = p.name?.toLowerCase() || '';
      const sku = p.sku?.toLowerCase() || '';
      const term = searchTerm.toLowerCase();
      const matchesSearch = name.includes(term) || sku.includes(term);
      if (!matchesSearch) return false;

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

    filtered.sort((a, b) => {
      const availableA = (a.physical_stock || 0) - (a.reserved_stock || 0);
      const availableB = (b.physical_stock || 0) - (b.reserved_stock || 0);
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'physical_stock') return (b.physical_stock || 0) - (a.physical_stock || 0);
      if (sortBy === 'reserved_stock') return (b.reserved_stock || 0) - (a.reserved_stock || 0);
      if (sortBy === 'available') return availableB - availableA;
      return 0;
    });
    return filtered;
  }, [products, searchTerm, sortBy, selectedTag]);

  // Selection helpers
  const toggleSelect = (xid: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(xid)) newSet.delete(xid);
    else newSet.add(xid);
    setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
    const filteredXIDs = filteredProducts.map(p => p.XID);
    const allSelected = filteredXIDs.every(xid => selectedIds.has(xid));
    if (allSelected) {
      const newSet = new Set(selectedIds);
      filteredXIDs.forEach(xid => newSet.delete(xid));
      setSelectedIds(newSet);
    } else {
      const newSet = new Set(selectedIds);
      filteredXIDs.forEach(xid => newSet.add(xid));
      setSelectedIds(newSet);
    }
  };

  // Submit
  const handleSubmit = async () => {
    if (selectedIds.size === 0) {
      setMessage({ type: 'error', text: 'حداقل یک محصول را انتخاب کنید.' });
      return;
    }
    if (!value || value <= 0) {
      setMessage({ type: 'error', text: 'مقدار معتبر وارد کنید.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);
    try {
      const payload = {
        product_ids: Array.from(selectedIds),
        action,
        value
      };
      const res = await axios.post(apiUrl('/products/update_stock.php'), payload);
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
        <h1 className="text-2xl font-bold text-ult-brand mb-6">بروزرسانی موجودی</h1>

        {message && (
          <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
            {message.text}
          </div>
        )}

        {/* Search, Sort, Tag Filter */}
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
              <option value="physical_stock">مرتب‌سازی: موجودی فیزیکی</option>
              <option value="reserved_stock">مرتب‌سازی: موجودی رزرو</option>
              <option value="available">مرتب‌سازی: موجودی قابل عرضه</option>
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
                <th className="p-4">موجودی فیزیکی</th>
                <th className="p-4">موجودی رزرو</th>
                <th className="p-4">قابل عرضه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ult-border-light">
              {filteredProducts.map((product) => {
                const available = (product.physical_stock || 0) - (product.reserved_stock || 0);
                return (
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
                    <td className="p-4 font-mono">{product.reserved_stock || 0}</td>
                    <td className={`p-4 font-mono font-bold ${available > 0 ? 'text-ult-success' : 'text-ult-error'}`}>
                      {available.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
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

      {/* Sticky Controller */}
      <div className="fixed bottom-0 left-0 right-0 bg-ult-card border-t border-ult-border p-4 shadow-xl z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-bold">{selectedIds.size}</span>
            <span>محصول انتخاب شده</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm whitespace-nowrap">عملیات:</label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value as any)}
                className="p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              >
                <option value="add_stock">افزایش موجودی (خرید)</option>
                <option value="reserve">رزرو</option>
                <option value="release">آزادسازی رزرو</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm whitespace-nowrap">مقدار:</label>
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                min="1"
                step="1"
                className="w-24 p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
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