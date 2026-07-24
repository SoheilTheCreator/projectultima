'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import { InvoiceItem, Invoice } from './InvoiceEdit';

interface InvoiceRefundProps {
  invoice?: Invoice & { items?: InvoiceItem[] }; // make it optional
  onClose: () => void;
  onRefund: () => void;
}

interface ReturnItem {
  itemId: number;
  quantity: number;
}

export default function InvoiceRefund({ invoice, onClose, onRefund }: InvoiceRefundProps) {
  // ----- CRASH-PROOF SAFETY: use a fallback object if invoice is missing -----
  const safeInvoice = invoice ?? {
    XID: '',
    invoice_number: 'N/A',
    customer_name: 'مشتری',
    items: [],
    invoice_type: 'invoice',
    customer_xid: '',
    marketer_xid: null,
    invoice_date: '',
    due_date: null,
    subtotal: 0,
    total_paid: 0,
    balance: 0,
    status: 'draft' as const,
    notes: null,
    created_at: '',
  };

  const initialItems = safeInvoice.items || [];
  const [returns, setReturns] = useState<ReturnItem[]>(
    initialItems.map(item => ({ 
      itemId: item.id ?? 0,
      quantity: 0 
    }))
  );
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const updateReturn = (itemId: number, quantity: number) => {
    setReturns(prev =>
      prev.map(r => r.itemId === itemId ? { ...r, quantity: Math.max(0, quantity) } : r)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const selected = returns.filter(r => r.quantity > 0);
    if (selected.length === 0) {
      setMessage({ type: 'error', text: 'حداقل یک کالا را برای بازگشت انتخاب کنید.' });
      setLoading(false);
      return;
    }

    // If XID is empty, don't submit
    if (!safeInvoice.XID) {
      setMessage({ type: 'error', text: 'شناسه فاکتور معتبر نیست.' });
      setLoading(false);
      return;
    }

    try {
      const payload = {
        original_invoice_xid: safeInvoice.XID,
        items: selected,
        reason: reason.trim() || null,
      };

      const res = await axios.post(apiUrl('/CRUD/create_refund_invoice.php'), payload);
      if (res.data.status === 'success') {
        setMessage({ type: 'success', text: 'فاکتور بازگشت با موفقیت ثبت شد.' });
        onRefund();
        setTimeout(() => onClose(), 1000);
      } else {
        setMessage({ type: 'error', text: res.data.message || 'خطا در ثبت بازگشت.' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {message && (
        <div className={`p-3 rounded-lg ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-ult-text-secondary text-sm font-bold mb-1">فاکتور اصلی</label>
          <input
            type="text"
            value={`${safeInvoice.invoice_number || 'N/A'} - ${safeInvoice.customer_name || 'مشتری'}`}
            disabled
            className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg/50 text-ult-text-muted cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-ult-text-secondary text-sm font-bold mb-1">کالاهای بازگشتی</label>
          {initialItems.length === 0 ? (
            <div className="text-ult-text-muted text-sm">هیچ کالایی در این فاکتور وجود ندارد.</div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto border border-ult-border rounded-lg p-2">
              {initialItems.map((item, idx) => {
                const returnItem = returns.find(r => r.itemId === (item.id ?? 0));
                return (
                  <div key={idx} className="flex items-center gap-3 p-2 border-b border-ult-border-light last:border-0">
                    <span className="flex-1 text-sm">{item.product_name}</span>
                    <span className="text-xs text-ult-text-muted">موجودی: {item.quantity}</span>
                    <input
                      type="number"
                      min="0"
                      max={item.quantity}
                      value={returnItem?.quantity || 0}
                      onChange={(e) => updateReturn(item.id ?? 0, Number(e.target.value))}
                      className="w-20 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm text-center"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <label className="block text-ult-text-secondary text-sm font-bold mb-1">دلیل بازگشت (اختیاری)</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
            placeholder="دلیل بازگشت کالاها..."
          />
        </div>

        <div className="flex gap-3 pt-4 border-t border-ult-border">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-ult-warning text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? 'در حال ثبت...' : 'ثبت بازگشت'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-ult-border text-ult-text-secondary rounded-lg hover:bg-ult-border/60 transition"
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  );
}