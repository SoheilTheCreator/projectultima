'use client';

import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import ProductEdit from './ProductEdit';
import ProductDelete from './ProductDelete';
import { Trash2, Package } from 'lucide-react';

interface ProductViewProps {
  products?: any[];
  showDeleted?: boolean;
  onToggleTrash?: () => void;
  onRefresh?: () => void;
}

export default function ProductView({
  products = [],
  showDeleted = false,
  onToggleTrash,
  onRefresh,
}: ProductViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'stock'>('name');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<any | null>(null);

  // Batch selection
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [batchProcessing, setBatchProcessing] = useState(false);
  const [batchMessage, setBatchMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const refreshList = () => {
    if (onRefresh) onRefresh();
    else window.location.reload();
  };

  const getGalleryImages = (gallery: any): string[] => {
    if (!gallery) return [];
    try {
      const parsed = typeof gallery === 'string' ? JSON.parse(gallery) : gallery;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  // Filter & sort
  const filteredRecords = useMemo(() => {
    if (!products || !Array.isArray(products)) return [];
    return products
      .filter((p) => {
        const name = p?.name?.toLowerCase() || '';
        const sku = p?.sku?.toLowerCase() || '';
        const term = searchTerm.toLowerCase();
        return name.includes(term) || sku.includes(term);
      })
      .sort((a, b) => {
        if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
        if (sortBy === 'price') return (b.sale_price || 0) - (a.sale_price || 0);
        if (sortBy === 'stock') return (b.physical_stock || 0) - (a.physical_stock || 0);
        return 0;
      });
  }, [products, searchTerm, sortBy]);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // ---- Selection handlers ----
  const toggleSelect = (xid: number) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(xid)) newSet.delete(xid);
    else newSet.add(xid);
    setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
    const allIds = filteredRecords.map(p => p.XID).filter((id: number) => id);
    if (selectedIds.size === allIds.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(allIds));
    }
  };

  // ---- Batch actions ----
  const performBatchAction = async (endpoint: string, payload: any, successMsg: string, errorMsg?: string) => {
    setBatchProcessing(true);
    setBatchMessage(null);
    try {
      const res = await axios.post(apiUrl(endpoint), payload);
      if (res.data.status === 'success') {
        setBatchMessage({ type: 'success', text: successMsg });
        setSelectedIds(new Set());
        refreshList();
      } else if (res.data.blocked_products && res.data.blocked_products.length > 0) {
        // Special handling for hard delete blocked products
        const blockedList = res.data.blocked_products.join('، ');
        setBatchMessage({
          type: 'error',
          text: `حذف دائمی امکان‌پذیر نیست. محصولات زیر در فاکتورها استفاده شده‌اند: ${blockedList}`,
        });
      } else {
        setBatchMessage({ type: 'error', text: res.data.message || errorMsg || 'خطا در عملیات.' });
      }
    } catch (err) {
      console.error(err);
      setBatchMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setBatchProcessing(false);
    }
  };

  const handleBatchSoftDelete = () => {
    if (selectedIds.size === 0) {
      setBatchMessage({ type: 'error', text: 'هیچ محصولی انتخاب نشده است.' });
      return;
    }
    if (!confirm(`آیا از حذف ${selectedIds.size} محصول انتخاب شده مطمئن هستید؟`)) return;
    performBatchAction(
      '/products/delete_products.php',
      { xids: Array.from(selectedIds) },
      `${selectedIds.size} محصول با موفقیت حذف شد.`
    );
  };

  const handleBatchRestore = () => {
    if (selectedIds.size === 0) {
      setBatchMessage({ type: 'error', text: 'هیچ محصولی انتخاب نشده است.' });
      return;
    }
    if (!confirm(`آیا از بازیابی ${selectedIds.size} محصول انتخاب شده مطمئن هستید؟`)) return;
    performBatchAction(
      '/products/restore_products.php',
      { xids: Array.from(selectedIds) },
      `${selectedIds.size} محصول بازیابی شد.`
    );
  };

  const handleBatchHardDelete = () => {
    if (selectedIds.size === 0) {
      setBatchMessage({ type: 'error', text: 'هیچ محصولی انتخاب نشده است.' });
      return;
    }
    if (!confirm(`آیا از حذف دائمی ${selectedIds.size} محصول انتخاب شده مطمئن هستید؟ این عملیات غیرقابل بازگشت است.`)) return;
    performBatchAction(
      '/products/hard_delete_products.php',
      { xids: Array.from(selectedIds) },
      `${selectedIds.size} محصول به طور دائمی حذف شد.`
    );
  };

  // ---- Single product actions ----
  const handleEditClick = (product: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingProduct(product);
  };

  const handleSoftDeleteClick = (product: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingProduct(product);
  };

  const handleRestoreClick = async (product: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`آیا از بازیابی محصول "${product.name}" مطمئن هستید؟`)) return;
    try {
      await axios.post(apiUrl('/products/restore_products.php'), { xids: [product.XID] });
      refreshList();
    } catch (err) {
      alert('خطا در بازیابی');
    }
  };

  const handleHardDeleteClick = async (product: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`آیا از حذف دائمی محصول "${product.name}" مطمئن هستید؟ این عملیات غیرقابل بازگشت است.`)) return;
    try {
      const res = await axios.post(apiUrl('/CRUD/hard_delete_products.php'), { xids: [product.XID] });
      if (res.data.status === 'success') {
        refreshList();
      } else if (res.data.blocked_products && res.data.blocked_products.length > 0) {
        alert(`حذف دائمی امکان‌پذیر نیست. این محصول در فاکتورها استفاده شده است.`);
      } else {
        alert(res.data.message || 'خطا در حذف دائمی');
      }
    } catch (err) {
      alert('خطای شبکه. دوباره تلاش کنید.');
    }
  };

  // ---- Render ----
  return (
    <div dir="rtl" className="min-h-screen bg-ult-bg p-4 sm:p-6 text-ult-text-primary">
      {/* Header: Search, Sort, Trash toggle */}
      <div className="mx-auto max-w-7xl mb-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex gap-3">
          <input
            placeholder="جستجو بر اساس نام یا SKU..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 p-3 rounded-xl border border-ult-border bg-ult-card shadow-sm outline-none focus:border-ult-brand transition-colors"
          />
          <select
            onChange={(e) => setSortBy(e.target.value as any)}
            className="p-3 rounded-xl border border-ult-border bg-ult-card shadow-sm outline-none focus:border-ult-brand transition-colors"
          >
            <option value="name">مرتب‌سازی: الفبا</option>
            <option value="price">مرتب‌سازی: قیمت فروش</option>
            <option value="stock">مرتب‌سازی: موجودی</option>
          </select>
        </div>
        <button
          onClick={onToggleTrash}
          className={`px-3 py-3 rounded-xl border transition flex items-center gap-1.5 whitespace-nowrap ${
            showDeleted
              ? 'border-ult-error bg-ult-error/10 text-ult-error'
              : 'border-ult-border bg-ult-card text-ult-text-muted hover:text-ult-text-primary hover:border-ult-brand'
          }`}
        >
          {showDeleted ? <Package className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
          <span className="text-xs font-medium">{showDeleted ? 'محصولات فعال' : 'سطل زباله'}</span>
        </button>
      </div>

      {/* Batch actions bar */}
      {selectedIds.size > 0 && (
        <div className="mx-auto max-w-7xl mb-4 p-3 bg-ult-card rounded-xl border border-ult-border flex flex-wrap justify-between items-center gap-3">
          <span className="text-sm text-ult-text-secondary">
            {selectedIds.size} محصول انتخاب شده
          </span>
          <div className="flex flex-wrap gap-2">
            {showDeleted ? (
              <>
                <button
                  onClick={handleBatchRestore}
                  disabled={batchProcessing}
                  className="px-4 py-2 bg-ult-success text-white font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
                >
                  ♻️ بازیابی
                </button>
                <button
                  onClick={handleBatchHardDelete}
                  disabled={batchProcessing}
                  className="px-4 py-2 bg-ult-error text-white font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
                >
                  🗑️ حذف دائمی
                </button>
              </>
            ) : (
              <button
                onClick={handleBatchSoftDelete}
                disabled={batchProcessing}
                className="px-4 py-2 bg-ult-error text-white font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {batchProcessing ? 'در حال حذف...' : '🗑️ حذف انتخاب‌ها'}
              </button>
            )}
          </div>
        </div>
      )}

      {batchMessage && (
        <div className={`mx-auto max-w-7xl mb-4 p-3 rounded-lg ${batchMessage.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
          {batchMessage.text}
        </div>
      )}

      {/* Table */}
      <div className="mx-auto max-w-7xl rounded-2xl border border-ult-border bg-ult-card shadow-xl overflow-hidden">
        <table className="w-full text-right text-xs">
          <thead className="bg-ult-header text-ult-text-secondary border-b border-ult-border font-black">
            <tr>
              <th className="p-4 w-10">
                <input
                  type="checkbox"
                  checked={filteredRecords.length > 0 && selectedIds.size === filteredRecords.filter(p => p.XID).length}
                  onChange={toggleSelectAll}
                  className="accent-ult-brand"
                />
              </th>
              <th className="p-4">محصول / SKU</th>
              <th className="p-4">موجودی</th>
              <th className="p-4">قیمت فروش</th>
              <th className="p-4">تیپ‌های قیمتی</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ult-border-light">
            {filteredRecords.map((item) => {
              const uniqueKey = item.XID || item.id || Math.random().toString();
              const isExpanded = expandedIds[uniqueKey] || false;
              const tiers = item.price_tiers || [];
              const tierCount = tiers.length;
              const availableStock = (item.physical_stock || 0) - (item.reserved_stock || 0);
              const galleryImages = getGalleryImages(item.gallery);
              const xid = item.XID;
              const isDeleted = item.deleted_at !== null;

              return (
                <React.Fragment key={uniqueKey}>
                  <tr
                    className={`hover:bg-ult-header/40 transition-colors cursor-pointer ${isDeleted ? 'opacity-50' : ''}`}
                    onClick={() => toggleExpand(uniqueKey)}
                  >
                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={xid ? selectedIds.has(xid) : false}
                        onChange={() => xid && toggleSelect(xid)}
                        className="accent-ult-brand"
                      />
                    </td>
                    <td className="p-4">
                      <div className="font-bold">{item.name || 'نامشخص'}</div>
                      <div className="text-[10px] text-ult-text-muted font-mono">{item.sku || 'N/A'}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-mono">{item.physical_stock || 0}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-mono font-bold text-ult-brand">
                        {(item.sale_price || 0).toLocaleString()}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="bg-ult-brand/10 text-ult-brand px-2 py-1 rounded-full text-[10px] font-bold">
                          {tierCount}
                        </span>
                        <span className="text-ult-brand/50 text-xs">{isExpanded ? '▲' : '▼'}</span>
                      </div>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-ult-bg/70">
                      <td colSpan={5} className="p-4 sm:p-6">
                        {/* Expanded details (same as before) */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                          {/* Left: Image & Info */}
                          <div className="lg:col-span-1 space-y-3">
                            <div className="rounded-lg overflow-hidden border border-ult-border bg-ult-card relative">
                              {item.image_path && (
                                <img
                                  src={item.image_path}
                                  alt={item.name || 'محصول'}
                                  className="w-full h-48 object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const parent = e.currentTarget.parentElement;
                                    const placeholder = parent?.querySelector('.placeholder-fallback');
                                    if (placeholder) placeholder.classList.remove('hidden');
                                  }}
                                />
                              )}
                              <div
                                className={`w-full h-48 flex items-center justify-center bg-ult-card/50 text-ult-text-muted placeholder-fallback ${
                                  item.image_path ? 'hidden' : ''
                                }`}
                              >
                                <div className="text-center">
                                  <svg className="w-12 h-12 mx-auto text-ult-border" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                  <div className="mt-1 text-xs">بدون تصویر</div>
                                </div>
                              </div>
                            </div>

                            {galleryImages.length > 0 && (
                              <div>
                                <div className="font-bold text-ult-text-secondary text-[11px]">تصاویر بیشتر:</div>
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-1">
                                  {galleryImages.map((url, idx) => (
                                    <img
                                      key={idx}
                                      src={url}
                                      alt={`تصویر ${idx + 1}`}
                                      className="w-full h-16 object-cover rounded-lg border border-ult-border hover:opacity-80 transition"
                                      onClick={(e) => { e.stopPropagation(); window.open(url, '_blank'); }}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="bg-ult-card rounded-lg p-3 border border-ult-border">
                              <div className="font-bold text-ult-text-secondary text-[11px]">شناسه:</div>
                              <div className="font-mono text-xs">{item.XID || '—'}</div>
                              <div className="font-bold text-ult-text-secondary text-[11px] mt-2">دسته‌بندی:</div>
                              <div className="text-xs">{item.category_main || '—'}</div>
                              {item.category_sub && (
                                <>
                                  <div className="font-bold text-ult-text-secondary text-[11px] mt-1">زیردسته:</div>
                                  <div className="text-xs">{item.category_sub}</div>
                                </>
                              )}
                              {item.tags && (
                                <div className="mt-2">
                                  <div className="font-bold text-ult-text-secondary text-[11px]">برچسب‌ها:</div>
                                  <div className="text-xs flex flex-wrap gap-1 mt-1">
                                    {(() => {
                                      try {
                                        const tags = JSON.parse(item.tags);
                                        return tags.map((t: string, i: number) => (
                                          <span key={i} className="bg-ult-brand/20 text-ult-brand px-2 py-0.5 rounded-full text-[9px]">{t}</span>
                                        ));
                                      } catch { return <span>{item.tags}</span>; }
                                    })()}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Middle: Description & Price/Stock */}
                          <div className="lg:col-span-1 space-y-3">
                            <div className="bg-ult-card rounded-lg p-3 border border-ult-border">
                              <div className="font-bold text-ult-text-secondary text-[11px]">توضیحات:</div>
                              <div className="text-xs leading-relaxed">{item.description || '—'}</div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="bg-ult-card rounded-lg p-3 border border-ult-border col-span-2 sm:col-span-1">
                                <div className="font-bold text-ult-text-secondary text-[10px]">قیمت‌ها</div>
                                <div className="mt-1 space-y-1">
                                  <div className="flex justify-between">
                                    <span className="text-[10px]">خرید:</span>
                                    <span className="font-mono text-xs">{(item.purchase_price || 0).toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-[10px]">فروش:</span>
                                    <span className="font-mono text-xs font-bold text-ult-brand">{(item.sale_price || 0).toLocaleString()}</span>
                                  </div>
                                  {item.discount_price !== undefined && item.discount_price !== null && (
                                    <div className="flex justify-between">
                                      <span className="text-[10px]">تخفیف‌خورده:</span>
                                      <span className="font-mono text-xs text-ult-error">{(Number(item.discount_price) || 0).toLocaleString()}</span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="bg-ult-card rounded-lg p-3 border border-ult-border col-span-2 sm:col-span-1">
                                <div className="font-bold text-ult-text-secondary text-[10px]">موجودی</div>
                                <div className="mt-1 space-y-1">
                                  <div className="flex justify-between">
                                    <span className="text-[10px]">فیزیکی:</span>
                                    <span className="font-mono text-xs">{item.physical_stock || 0}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-[10px]">رزرو شده:</span>
                                    <span className="font-mono text-xs text-ult-warning">{item.reserved_stock || 0}</span>
                                  </div>
                                  <div className="flex justify-between border-t border-ult-border-light pt-1 mt-1">
                                    <span className="text-[10px] font-bold">قابل عرضه:</span>
                                    <span className={`font-mono text-xs font-bold ${availableStock > 0 ? 'text-ult-success' : 'text-ult-error'}`}>
                                      {availableStock.toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {item.unit && (
                              <div className="bg-ult-card rounded-lg p-3 border border-ult-border">
                                <div className="font-bold text-ult-text-secondary text-[11px]">واحد:</div>
                                <div className="text-xs">{item.unit}</div>
                              </div>
                            )}
                          </div>

                          {/* Right: Price Tiers */}
                          <div className="lg:col-span-1">
                            <div className="bg-ult-card rounded-lg p-3 border border-ult-border h-full">
                              <div className="font-bold text-ult-text-secondary text-[11px] mb-2">تیپ‌های قیمتی:</div>
                              {tierCount === 0 ? (
                                <div className="text-ult-text-muted text-xs">هیچ تیپ قیمتی ثبت نشده است.</div>
                              ) : (
                                <div className="space-y-2 max-h-60 overflow-y-auto">
                                  {tiers.map((t: any, i: number) => (
                                    <div key={i} className="flex justify-between items-center bg-ult-bg/50 p-2 rounded-lg border border-ult-border">
                                      <span className="text-xs font-bold">{t.tier_name || 'تیپ'}</span>
                                      <span className="font-mono font-bold text-ult-brand">{(t.price || 0).toLocaleString()}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-4 flex flex-wrap gap-2 justify-center">
                          {showDeleted ? (
                            <>
                              <button
                                onClick={(e) => handleRestoreClick(item, e)}
                                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-ult-success/20 text-ult-success hover:bg-ult-success/30 transition"
                              >
                                ♻️ بازیابی
                              </button>
                              <button
                                onClick={(e) => handleHardDeleteClick(item, e)}
                                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-ult-error/20 text-ult-error hover:bg-ult-error/30 transition"
                              >
                                🗑️ حذف دائمی
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={(e) => handleEditClick(item, e)}
                                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-ult-brand/20 text-ult-brand hover:bg-ult-brand/30 transition"
                              >
                                ✏️ ویرایش
                              </button>
                              <button
                                onClick={(e) => handleSoftDeleteClick(item, e)}
                                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-ult-error/20 text-ult-error hover:bg-ult-error/30 transition"
                              >
                                🗑️ حذف
                              </button>
                            </>
                          )}
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleExpand(uniqueKey); }}
                            className="px-3 py-1.5 text-xs font-bold rounded-lg bg-ult-border/20 text-ult-text-muted hover:bg-ult-border/40 transition"
                          >
                            بستن
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-ult-text-muted">
                  {showDeleted ? 'سطل زباله خالی است.' : 'هیچ محصولی یافت نشد.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingProduct && (
        <ProductEdit
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSuccess={refreshList}
        />
      )}

      {/* Delete Modal (single soft-delete) */}
      {deletingProduct && (
        <ProductDelete
          product={deletingProduct}
          onClose={() => setDeletingProduct(null)}
          onSuccess={refreshList}
        />
      )}
    </div>
  );
}