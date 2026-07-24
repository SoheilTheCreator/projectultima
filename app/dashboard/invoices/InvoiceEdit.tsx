'use client';

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import CustomerSelector from './CustomerSelector';
import moment from 'moment-jalaali';

// ---------- Interfaces ----------
export interface Product {
  XID: string;
  name: string;
  sku: string;
  unit: string;
  sale_price: number;
}

export interface Account {
  XID: string;
  account_name: string;
  bank_name: string;
}

export interface InvoiceItem {
  id?: number;
  product_xid: string;
  product_name: string;
  unit: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total: number;
}

export interface InvoicePayment {
  id?: number;
  account_xid: string;
  amount: number;
  payment_method: 'cash' | 'card' | 'transfer';
  notes: string;
}

export interface Invoice {
  XID: string;
  invoice_number: string;
  invoice_type: 'proforma' | 'invoice';
  customer_xid: string;
  customer_name?: string;
  marketer_xid: string | null;
  invoice_date: string;
  due_date: string | null;
  subtotal: number;
  total_paid: number;
  balance: number;
  status: 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'cancelled';
  notes: string | null;
  created_at: string;
}

interface InvoiceEditProps {
  invoice: Invoice;
  items: InvoiceItem[];
  payments: InvoicePayment[];
  onClose: () => void;
  onSave: (updatedInvoice: Invoice) => void;
}

type PaymentMethod = 'cash' | 'card' | 'transfer';

// ---------- Helpers ----------
function toGregorian(jalali: string): string {
  if (!jalali) return '';
  try {
    const m = moment(jalali, 'jYYYY-jMM-jDD');
    return m.isValid() ? m.format('YYYY-MM-DD') : '';
  } catch {
    return '';
  }
}

function toJalali(gregorian: string): string {
  if (!gregorian) return '';
  try {
    const m = moment(gregorian, 'YYYY-MM-DD');
    return m.isValid() ? m.format('jYYYY-jMM-jDD') : '';
  } catch {
    return '';
  }
}

// Helper to safely get numeric value
const toNumber = (val: any): number => {
  const num = Number(val);
  return isNaN(num) ? 0 : num;
};

export default function InvoiceEdit({ invoice, items, payments, onClose, onSave }: InvoiceEditProps) {
  // ---------- State ----------
  const [products, setProducts] = useState<Product[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Header
  const [invoiceType, setInvoiceType] = useState(invoice.invoice_type);
  const [customerXid, setCustomerXid] = useState(invoice.customer_xid);
  const [marketerXid, setMarketerXid] = useState(invoice.marketer_xid || '');
  const [invoiceDate, setInvoiceDate] = useState(toJalali(invoice.invoice_date));
  const [dueDate, setDueDate] = useState(invoice.due_date ? toJalali(invoice.due_date) : '');
  const [status, setStatus] = useState(invoice.status);
  const [notes, setNotes] = useState(invoice.notes || '');

  // ---------- Normalize initial items and payments ----------
  const defaultItem = (): InvoiceItem => ({
    product_xid: '',
    product_name: '',
    unit: '',
    quantity: 1,
    unit_price: 0,
    discount: 0,
    total: 0,
  });

  const defaultPayment = (): InvoicePayment => ({
    account_xid: '',
    amount: 0,
    payment_method: 'cash',
    notes: '',
  });

  // Ensure every item has numeric fields and a valid total
  const normalizeItems = (rawItems: InvoiceItem[]): InvoiceItem[] => {
    if (!rawItems || rawItems.length === 0) return [defaultItem()];
    return rawItems.map((item) => ({
      ...item,
      quantity: toNumber(item.quantity),
      unit_price: toNumber(item.unit_price),
      discount: toNumber(item.discount),
      total: toNumber(item.total) || (toNumber(item.quantity) * toNumber(item.unit_price) - toNumber(item.discount)),
    }));
  };

  const normalizePayments = (rawPayments: InvoicePayment[]): InvoicePayment[] => {
    if (!rawPayments || rawPayments.length === 0) return [defaultPayment()];
    return rawPayments.map((p) => ({
      ...p,
      amount: toNumber(p.amount),
    }));
  };

  // ---------- State for items and payments ----------
  const [editItems, setEditItems] = useState<InvoiceItem[]>(() => normalizeItems(items));
  const [editPayments, setEditPayments] = useState<InvoicePayment[]>(() => normalizePayments(payments));

  // ---------- Computed totals ----------
  const subtotal = useMemo(() => {
    return editItems.reduce((sum, item) => sum + toNumber(item.total), 0);
  }, [editItems]);

  const totalPaid = useMemo(() => {
    return editPayments.reduce((sum, p) => sum + toNumber(p.amount), 0);
  }, [editPayments]);

  const balance = subtotal - totalPaid;

  // ---------- Fetch products & accounts ----------
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const prodRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'products',
          limit: 'all',
        });
        if (prodRes.data.status === 'success') {
          setProducts(prodRes.data.data || []);
        }

        const accRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'banking_account',
          limit: 'all',
        });
        if (accRes.data.status === 'success') {
          setAccounts(accRes.data.data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ---------- Helpers ----------
  const getId = (item: any) => item?.XID || item?.xid || item?.id || null;

  const getProductDisplay = (prod: Product) => {
    return `${prod.name} (${prod.sku || 'N/A'}) - ${prod.unit || '—'}`;
  };

  // ---------- Items management ----------
  const addItem = () => {
    setEditItems([...editItems, defaultItem()]);
  };

  const removeItem = (index: number) => {
    if (editItems.length === 1) return;
    setEditItems(editItems.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...editItems];
    const item = newItems[index];

    if (field === 'product_xid') {
      const product = products.find(p => getId(p) === value);
      if (product) {
        item.product_xid = value;
        item.product_name = product.name;
        item.unit = product.unit || '';
        item.unit_price = toNumber(product.sale_price);
      }
    } else if (field === 'quantity' || field === 'unit_price' || field === 'discount') {
      // Convert to number, keep as number
      (item as any)[field] = toNumber(value);
    } else {
      (item as any)[field] = value;
    }

    // Recalculate total
    item.total = toNumber(item.quantity) * toNumber(item.unit_price) - toNumber(item.discount);
    setEditItems(newItems);
  };

  // ---------- Payments management ----------
  const addPayment = () => {
    setEditPayments([...editPayments, defaultPayment()]);
  };

  const removePayment = (index: number) => {
    if (editPayments.length === 1) return;
    setEditPayments(editPayments.filter((_, i) => i !== index));
  };

  const updatePayment = (index: number, field: keyof InvoicePayment, value: any) => {
    const newPayments = [...editPayments];
    if (field === 'amount') {
      (newPayments[index] as any)[field] = toNumber(value);
    } else {
      (newPayments[index] as any)[field] = value;
    }
    setEditPayments(newPayments);
  };

  // ---------- Submit ----------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    // Validate
    if (!customerXid) {
      setMessage({ type: 'error', text: 'لطفاً مشتری را انتخاب کنید.' });
      setSubmitting(false);
      return;
    }

    const validItems = editItems.filter(item => item.product_xid && toNumber(item.quantity) > 0 && toNumber(item.unit_price) > 0);
    if (validItems.length === 0) {
      setMessage({ type: 'error', text: 'حداقل یک کالا با تعداد و قیمت معتبر وارد کنید.' });
      setSubmitting(false);
      return;
    }

    const validPayments = editPayments.filter(p => p.account_xid && toNumber(p.amount) > 0);
    if (validPayments.length === 0) {
      setMessage({ type: 'error', text: 'حداقل یک پرداخت با مبلغ معتبر وارد کنید.' });
      setSubmitting(false);
      return;
    }

    // Balance alert
    if (balance > 0) {
      if (!confirm(`مبلغ پرداختی کمتر از کل فاکتور است. مبلغ ${balance.toLocaleString()} ریال به‌عنوان بدهی مشتری ثبت می‌شود. ادامه می‌دهید؟`)) {
        setSubmitting(false);
        return;
      }
    } else if (balance < 0) {
      if (!confirm(`مبلغ پرداختی بیشتر از کل فاکتور است. مبلغ ${Math.abs(balance).toLocaleString()} ریال به‌عنوان اعتبار مشتری ثبت می‌شود. ادامه می‌دهید؟`)) {
        setSubmitting(false);
        return;
      }
    }

    const payload = {
      invoice_xid: invoice.XID,
      invoice_type: invoiceType,
      customer_xid: customerXid,
      marketer_xid: marketerXid || null,
      invoice_date: toGregorian(invoiceDate),
      due_date: dueDate ? toGregorian(dueDate) : null,
      status,
      notes: notes || null,
      items: validItems.map(item => ({
        product_xid: item.product_xid,
        quantity: toNumber(item.quantity),
        unit_price: toNumber(item.unit_price),
        discount: toNumber(item.discount),
        total: toNumber(item.total),
      })),
      payments: validPayments.map(p => ({
        account_xid: p.account_xid,
        amount: toNumber(p.amount),
        payment_method: p.payment_method,
        notes: p.notes || null,
      })),
    };

    try {
      const res = await axios.post(apiUrl('/invoices/update_invoice.php'), payload);
      if (res.data.status === 'success') {
        const updatedInvoice: Invoice = {
          ...invoice,
          customer_xid: customerXid,
          invoice_type: invoiceType,
          invoice_date: toGregorian(invoiceDate),
          due_date: dueDate ? toGregorian(dueDate) : null,
          status,
          notes: notes || null,
          subtotal,
          total_paid: totalPaid,
          balance,
        };
        onSave(updatedInvoice);
        setMessage({ type: 'success', text: 'فاکتور با موفقیت ویرایش شد.' });
        setTimeout(() => onClose(), 1000);
      } else {
        setMessage({ type: 'error', text: res.data.message || 'خطا در ویرایش فاکتور.' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-4 text-center text-ult-brand">در حال بارگذاری...</div>;

  return (
    <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
      {message && (
        <div className={`p-3 rounded-lg ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Header Info */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">شماره فاکتور</label>
              <input
                type="text"
                value={invoice.invoice_number}
                disabled
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg/50 text-ult-text-muted cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">نوع فاکتور</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    value="proforma"
                    checked={invoiceType === 'proforma'}
                    onChange={() => setInvoiceType('proforma')}
                    className="accent-ult-brand"
                  />
                  <span className="text-sm">پیش فاکتور</span>
                </label>
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    value="invoice"
                    checked={invoiceType === 'invoice'}
                    onChange={() => setInvoiceType('invoice')}
                    className="accent-ult-brand"
                  />
                  <span className="text-sm">فاکتور</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Customer */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">مشتری</label>
              <CustomerSelector
                value={customerXid}
                onChange={setCustomerXid}
                placeholder="جستجو و انتخاب مشتری..."
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">بازاریاب (اختیاری)</label>
              <CustomerSelector
                value={marketerXid}
                onChange={setMarketerXid}
                placeholder="جستجو و انتخاب بازاریاب..."
              />
            </div>
          </div>
        </div>

        {/* Dates */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">تاریخ (شمسی)</label>
              <input
                type="text"
                value={invoiceDate || ''}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                placeholder="۱۴۰۴-۰۴-۱۲"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">سررسید (شمسی)</label>
              <input
                type="text"
                value={dueDate || ''}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                placeholder="۱۴۰۴-۰۴-۱۲"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">وضعیت</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Invoice['status'])}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              >
                <option value="draft">پیش‌نویس</option>
                <option value="sent">ارسال شده</option>
                <option value="paid">پرداخت شده</option>
                <option value="partial">بخشی پرداخت</option>
                <option value="overdue">گذشته از موعد</option>
                <option value="cancelled">لغو شده</option>
              </select>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h4 className="text-sm font-bold text-ult-text-secondary mb-2">اقلام فاکتور</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="text-ult-text-muted border-b border-ult-border">
                  <th className="p-1">محصول</th>
                  <th className="p-1">تعداد</th>
                  <th className="p-1">قیمت واحد</th>
                  <th className="p-1">تخفیف</th>
                  <th className="p-1">مجموع</th>
                  <th className="p-1"></th>
                </tr>
              </thead>
              <tbody>
                {editItems.map((item, index) => (
                  <tr key={index} className="border-b border-ult-border-light">
                    <td className="p-1">
                      <select
                        value={item.product_xid || ''}
                        onChange={(e) => updateItem(index, 'product_xid', e.target.value)}
                        className="w-full p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      >
                        <option value="">انتخاب</option>
                        {products.map(p => {
                          const id = getId(p);
                          if (!id) return null;
                          return <option key={`prod-${id}`} value={id}>{getProductDisplay(p)}</option>;
                        })}
                      </select>
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                        className="w-16 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        min="0"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                        className="w-24 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        min="0"
                        value={item.discount}
                        onChange={(e) => updateItem(index, 'discount', e.target.value)}
                        className="w-20 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-1 font-mono font-bold">{toNumber(item.total).toLocaleString()}</td>
                    <td className="p-1">
                      <button type="button" onClick={() => removeItem(index)} className="text-ult-error hover:opacity-70">✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={addItem} className="mt-2 text-ult-brand text-sm hover:underline">+ افزودن کالا</button>
          <div className="mt-2 text-sm"><span className="font-bold">زیرمجموع:</span> {subtotal.toLocaleString()} ریال</div>
        </div>

        {/* Payments */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h4 className="text-sm font-bold text-ult-text-secondary mb-2">پرداخت‌ها</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="text-ult-text-muted border-b border-ult-border">
                  <th className="p-1">باکس</th>
                  <th className="p-1">مبلغ</th>
                  <th className="p-1">روش</th>
                  <th className="p-1">توضیحات</th>
                  <th className="p-1"></th>
                </tr>
              </thead>
              <tbody>
                {editPayments.map((payment, index) => (
                  <tr key={index} className="border-b border-ult-border-light">
                    <td className="p-1">
                      <select
                        value={payment.account_xid || ''}
                        onChange={(e) => updatePayment(index, 'account_xid', e.target.value)}
                        className="w-full p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      >
                        <option value="">انتخاب</option>
                        {accounts.map(acc => {
                          const id = getId(acc);
                          if (!id) return null;
                          return <option key={`acc-${id}`} value={id}>{acc.account_name} ({acc.bank_name})</option>;
                        })}
                      </select>
                    </td>
                    <td className="p-1">
                      <input
                        type="number"
                        min="0"
                        value={payment.amount}
                        onChange={(e) => updatePayment(index, 'amount', e.target.value)}
                        className="w-24 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-1">
                      <select
                        value={payment.payment_method}
                        onChange={(e) => updatePayment(index, 'payment_method', e.target.value as PaymentMethod)}
                        className="w-full p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      >
                        <option value="cash">نقدی</option>
                        <option value="card">کارت</option>
                        <option value="transfer">انتقال</option>
                      </select>
                    </td>
                    <td className="p-1">
                      <input
                        type="text"
                        value={payment.notes || ''}
                        onChange={(e) => updatePayment(index, 'notes', e.target.value)}
                        placeholder="توضیحات"
                        className="w-full p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-1">
                      <button type="button" onClick={() => removePayment(index)} className="text-ult-error hover:opacity-70">✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={addPayment} className="mt-2 text-ult-brand text-sm hover:underline">+ افزودن پرداخت</button>
          <div className="mt-2 text-sm">
            <span className="font-bold">کل پرداختی:</span> {totalPaid.toLocaleString()} ریال
            <br />
            <span className="font-bold">مانده:</span>
            <span className={`font-bold ${balance === 0 ? 'text-ult-success' : balance > 0 ? 'text-ult-error' : 'text-ult-warning'}`}>
              {balance === 0 ? 'تسویه ✅' : balance > 0 ? `بدهی: ${balance.toLocaleString()} 🟡` : `اعتبار: ${Math.abs(balance).toLocaleString()} 🟢`}
            </span>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-ult-text-secondary text-sm font-bold mb-1">یادداشت</label>
          <textarea
            value={notes || ''}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
            placeholder="یادداشت..."
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4 border-t border-ult-border">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {submitting ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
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