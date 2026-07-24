'use client';

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import { useRouter } from 'next/navigation';
import moment from 'moment-jalaali';  // ✅ import after installing

// ---------- Interfaces ----------
interface Product {
  XID: string;
  name: string;
  sku: string;
  unit: string;
  sale_price: number;
  physical_stock: number;
}

interface Customer {
  XID: string;
  fullname?: string;
  name: string;
  phone?: string;
  company?: string;
  role?: string;
}

interface Account {
  XID: string;
  account_name: string;
  bank_name: string;
  liquidity: number;
}

interface InvoiceItem {
  product_xid: string;
  product_name: string;
  unit: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total: number;
}

interface Payment {
  account_xid: string;
  amount: number;
  payment_method: 'cash' | 'card' | 'transfer';
  notes: string;
}

type InvoiceType = 'proforma' | 'invoice';
type PaymentMethod = 'cash' | 'card' | 'transfer';

// ---------- Helper to get ID ----------
function getId(item: any): string | null {
  if (!item || typeof item !== 'object') return null;
  if (item.XID) return String(item.XID);
  if (item.xid) return String(item.xid);
  if (item.id) return String(item.id);
  return null;
}

// ---------- Jalali date helpers ----------
function toGregorian(jalali: string): string {
  if (!jalali) return '';
  try {
    const m = moment(jalali, 'jYYYY-jMM-jDD');
    if (!m.isValid()) return '';
    return m.format('YYYY-MM-DD');
  } catch {
    return '';
  }
}

function toJalali(gregorian: string): string {
  if (!gregorian) return '';
  try {
    const m = moment(gregorian, 'YYYY-MM-DD');
    if (!m.isValid()) return '';
    return m.format('jYYYY-jMM-jDD');
  } catch {
    return '';
  }
}

export default function CreateInvoicePage() {
  const router = useRouter();

  // ---------- Data ----------
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ---------- Invoice Header ----------
  const [invoiceType, setInvoiceType] = useState<InvoiceType>('invoice');
  const [customerId, setCustomerId] = useState<string>('');
  const [marketerId, setMarketerId] = useState<string>('');
  const [invoiceDate, setInvoiceDate] = useState<string>(
    toJalali(new Date().toISOString().split('T')[0])
  );
  const [dueDate, setDueDate] = useState<string>(invoiceDate);
  const [dueDateUserChanged, setDueDateUserChanged] = useState(false);
  const [notes, setNotes] = useState<string>('');

  // Customer search
  const [customerSearch, setCustomerSearch] = useState('');
  const [marketerSearch, setMarketerSearch] = useState('');

  // ---------- Items ----------
  const [items, setItems] = useState<InvoiceItem[]>([
    { product_xid: '', product_name: '', unit: '', quantity: 1, unit_price: 0, discount: 0, total: 0 }
  ]);

  // ---------- Payments ----------
  const [payments, setPayments] = useState<Payment[]>([
    { account_xid: '', amount: 0, payment_method: 'cash', notes: '' }
  ]);

  // ---------- Computed totals ----------
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.total || 0), 0);
  }, [items]);

  const totalPaid = useMemo(() => {
    return payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  }, [payments]);

  const balance = subtotal - totalPaid;

  // ---------- Fetch data ----------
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

        const custRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'customers',
          limit: 'all',
        });
        if (custRes.data.status === 'success') {
          setCustomers(custRes.data.data || []);
        }

        const accRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'banking_account',
          limit: 'all',
        });
        if (accRes.data.status === 'success') {
          setAccounts(accRes.data.data || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setMessage({ type: 'error', text: 'خطا در دریافت داده‌ها' });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ---------- Helpers ----------
  const getCustomerDisplay = (cust: Customer) => {
    const name = cust.fullname || cust.name || 'مشتری';
    const phone = cust.phone ? ` (${cust.phone})` : '';
    return name + phone;
  };

  const getProductDisplay = (prod: Product) => {
    return `${prod.name} (${prod.sku || 'N/A'}) - ${prod.unit || '—'}`;
  };

  // ---------- Customer search logic ----------
  const findCustomerBySearch = (search: string) => {
    const trimmed = search.trim().toLowerCase();
    const found = customers.find(c => {
      const name = (c.fullname || c.name || '').toLowerCase();
      const phone = (c.phone || '').toLowerCase();
      return name.includes(trimmed) || phone.includes(trimmed);
    });
    return found ? getId(found) : null;
  };

  // ---------- Items management ----------
  const addItem = () => {
    setItems([
      ...items,
      { product_xid: '', product_name: '', unit: '', quantity: 1, unit_price: 0, discount: 0, total: 0 }
    ]);
  };

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    const item = newItems[index];
    if (field === 'product_xid') {
      const product = products.find(p => getId(p) === value);
      if (product) {
        item.product_xid = value;
        item.product_name = product.name;
        item.unit = product.unit || '';
        item.unit_price = product.sale_price || 0;
      }
    } else {
      (item as any)[field] = value;
    }
    item.total = (item.quantity || 0) * (item.unit_price || 0) - (item.discount || 0);
    setItems(newItems);
  };

  // ---------- Payments management ----------
  const addPayment = () => {
    setPayments([
      ...payments,
      { account_xid: '', amount: 0, payment_method: 'cash', notes: '' }
    ]);
  };

  const removePayment = (index: number) => {
    if (payments.length === 1) return;
    setPayments(payments.filter((_, i) => i !== index));
  };

  const updatePayment = (index: number, field: keyof Payment, value: any) => {
    const newPayments = [...payments];
    const payment = newPayments[index];
    (payment as any)[field] = value;
    setPayments(newPayments);
  };

  // ---------- Date handlers ----------
  const handleInvoiceDateChange = (value: string) => {
    setInvoiceDate(value);
    if (!dueDateUserChanged) {
      setDueDate(value);
    }
  };

  const handleDueDateChange = (value: string) => {
    setDueDate(value);
    setDueDateUserChanged(true);
  };

  // ---------- Submit ----------
  const handleSubmit = async (e: React.FormEvent, saveAsProforma: boolean = false) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    if (!customerId) {
      setMessage({ type: 'error', text: 'لطفاً مشتری را انتخاب کنید.' });
      setSubmitting(false);
      return;
    }

    const validItems = items.filter(item => item.product_xid && item.quantity > 0 && item.unit_price > 0);
    if (validItems.length === 0) {
      setMessage({ type: 'error', text: 'حداقل یک کالا با تعداد و قیمت معتبر وارد کنید.' });
      setSubmitting(false);
      return;
    }

    const validPayments = payments.filter(p => p.account_xid && p.amount > 0);
    if (validPayments.length === 0) {
      setMessage({ type: 'error', text: 'حداقل یک پرداخت با مبلغ معتبر وارد کنید.' });
      setSubmitting(false);
      return;
    }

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
      client_id: 1,
      invoice_type: saveAsProforma ? 'proforma' : invoiceType,
      customer_xid: customerId,
      marketer_xid: marketerId || null,
      invoice_date: toGregorian(invoiceDate),
      due_date: dueDate ? toGregorian(dueDate) : null,
      notes: notes || null,
      items: validItems.map(item => ({
        product_xid: item.product_xid,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount: item.discount || 0,
        total: item.total,
      })),
      payments: validPayments.map(p => ({
        account_xid: p.account_xid,
        amount: p.amount,
        payment_method: p.payment_method,
        notes: p.notes || null,
      })),
    };

    console.log('📤 Submitting invoice:', JSON.stringify(payload, null, 2));

    try {
      const res = await axios.post(apiUrl('/invoices/create_invoice.php'), payload);
      if (res.data.status === 'success') {
        setMessage({ type: 'success', text: `فاکتور با موفقیت ثبت شد. شماره: ${res.data.invoice_number}` });
        setTimeout(() => router.push('/dashboard/invoices'), 2000);
      } else {
        setMessage({ type: 'error', text: res.data.message || 'خطا در ثبت فاکتور.' });
      }
    } catch (error: any) {
      console.error('❌ Submit error:', error);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- Render ----------
  if (loading) return <div className="p-8 text-center text-ult-brand">در حال بارگذاری...</div>;

  return (
    <div dir="rtl" className="max-w-6xl mx-auto p-4 sm:p-6 bg-ult-card rounded-2xl border border-ult-border shadow-xl">
      <h2 className="text-xl font-bold text-ult-brand mb-6">ایجاد فاکتور جدید</h2>

      {message && (
        <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
        {/* 1. Header Info */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">اطلاعات فاکتور</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                  <span className="text-sm">فاکتور نهایی</span>
                </label>
              </div>
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">تاریخ (شمسی)</label>
              <input
                type="text"
                value={invoiceDate}
                onChange={(e) => handleInvoiceDateChange(e.target.value)}
                placeholder="۱۴۰۴-۰۴-۱۲"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">سررسید (شمسی)</label>
              <input
                type="text"
                value={dueDate}
                onChange={(e) => handleDueDateChange(e.target.value)}
                placeholder="۱۴۰۴-۰۴-۱۲"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
            </div>
          </div>
        </div>

        {/* 2. Customers */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">مشتری و بازاریاب</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">
                مشتری <span className="text-ult-error">*</span>
              </label>
              <input
                type="text"
                list="customer-list"
                value={customerSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomerSearch(val);
                  const foundId = findCustomerBySearch(val);
                  setCustomerId(foundId || '');
                }}
                placeholder="جستجو با نام یا تلفن..."
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
              <datalist id="customer-list">
                {customers
                  .filter(cust => getId(cust) !== null)
                  .map(cust => {
                    const id = getId(cust)!;
                    return <option key={`cust-${id}`} value={getCustomerDisplay(cust)} />;
                  })}
              </datalist>
              {customerId && (
                <div className="text-xs text-ult-text-muted mt-1">
                  شناسه مشتری: {customerId}
                </div>
              )}
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">بازاریاب (اختیاری)</label>
              <input
                type="text"
                list="marketer-list"
                value={marketerSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  setMarketerSearch(val);
                  const foundId = findCustomerBySearch(val);
                  setMarketerId(foundId || '');
                }}
                placeholder="جستجو با نام یا تلفن..."
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
              <datalist id="marketer-list">
                {customers
                  .filter(cust => getId(cust) !== null)
                  .map(cust => {
                    const id = getId(cust)!;
                    return <option key={`mkt-${id}`} value={getCustomerDisplay(cust)} />;
                  })}
              </datalist>
              {marketerId && (
                <div className="text-xs text-ult-text-muted mt-1">
                  شناسه بازاریاب: {marketerId}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Items */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">اقلام فاکتور</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="text-ult-text-secondary border-b border-ult-border">
                  <th className="p-2 whitespace-nowrap">محصول</th>
                  <th className="p-2 whitespace-nowrap">تعداد</th>
                  <th className="p-2 whitespace-nowrap">قیمت واحد</th>
                  <th className="p-2 whitespace-nowrap">واحد</th>
                  <th className="p-2 whitespace-nowrap">تخفیف</th>
                  <th className="p-2 whitespace-nowrap">مجموع</th>
                  <th className="p-2 whitespace-nowrap"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="border-b border-ult-border-light">
                    <td className="p-2">
                      <select
                        value={item.product_xid}
                        onChange={(e) => updateItem(index, 'product_xid', e.target.value)}
                        className="w-full p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      >
                        <option value="">انتخاب</option>
                        {products
                          .filter(prod => getId(prod) !== null)
                          .map(prod => {
                            const id = getId(prod)!;
                            return (
                              <option key={`prod-${id}`} value={id}>
                                {getProductDisplay(prod)}
                              </option>
                            );
                          })}
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                        className="w-16 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min="0"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                        className="w-24 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-2 text-ult-text-muted">{item.unit || '—'}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        min="0"
                        value={item.discount}
                        onChange={(e) => updateItem(index, 'discount', e.target.value)}
                        className="w-20 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-2 font-mono font-bold">
                      {item.total.toLocaleString()}
                    </td>
                    <td className="p-2">
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-ult-error hover:opacity-70 transition"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={addItem}
            className="mt-2 text-ult-brand text-sm hover:underline"
          >
            + افزودن کالا
          </button>
          <div className="mt-3 p-2 bg-ult-card rounded-lg border border-ult-border text-sm">
            <span className="font-bold">زیرمجموع: </span>
            <span className="font-mono">{subtotal.toLocaleString()} ریال</span>
          </div>
        </div>

        {/* 4. Payments */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">پرداخت‌ها</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="text-ult-text-secondary border-b border-ult-border">
                  <th className="p-2 whitespace-nowrap">باکس</th>
                  <th className="p-2 whitespace-nowrap">مبلغ</th>
                  <th className="p-2 whitespace-nowrap">روش پرداخت</th>
                  <th className="p-2 whitespace-nowrap">توضیحات</th>
                  <th className="p-2 whitespace-nowrap"></th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment, index) => (
                  <tr key={index} className="border-b border-ult-border-light">
                    <td className="p-2">
                      <select
                        value={payment.account_xid}
                        onChange={(e) => updatePayment(index, 'account_xid', e.target.value)}
                        className="w-full p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      >
                        <option value="">انتخاب</option>
                        {accounts
                          .filter(acc => getId(acc) !== null)
                          .map(acc => {
                            const id = getId(acc)!;
                            return (
                              <option key={`acc-${id}`} value={id}>
                                {acc.account_name} ({acc.bank_name})
                              </option>
                            );
                          })}
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min="0"
                        value={payment.amount}
                        onChange={(e) => updatePayment(index, 'amount', Number(e.target.value))}
                        className="w-24 p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-2">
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
                    <td className="p-2">
                      <input
                        type="text"
                        value={payment.notes || ''}
                        onChange={(e) => updatePayment(index, 'notes', e.target.value)}
                        placeholder="توضیحات"
                        className="w-full p-1 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <button
                        type="button"
                        onClick={() => removePayment(index)}
                        className="text-ult-error hover:opacity-70 transition"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={addPayment}
            className="mt-2 text-ult-brand text-sm hover:underline"
          >
            + افزودن پرداخت
          </button>
          <div className="mt-3 p-2 bg-ult-card rounded-lg border border-ult-border text-sm">
            <span className="font-bold">کل پرداختی: </span>
            <span className="font-mono">{totalPaid.toLocaleString()} ریال</span>
            <br />
            <span className="font-bold">مانده: </span>
            <span className={`font-mono font-bold ${
              balance === 0 ? 'text-ult-success' : balance > 0 ? 'text-ult-error' : 'text-ult-warning'
            }`}>
              {balance === 0 ? 'تسویه کامل ✅' : balance > 0 ? `بدهی مشتری: ${balance.toLocaleString()} ریال 🟡` : `اعتبار مشتری: ${Math.abs(balance).toLocaleString()} ریال 🟢`}
            </span>
          </div>
        </div>

        {/* 5. Notes */}
        <div>
          <label className="block text-ult-text-secondary text-sm font-bold mb-1">توضیحات (اختیاری)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="توضیحات تکمیلی فاکتور..."
            className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
          />
        </div>

        {/* 6. Buttons */}
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-3 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {submitting ? 'در حال ثبت...' : 'ثبت فاکتور نهایی'}
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={submitting}
            className="flex-1 py-3 bg-ult-border text-ult-text-secondary font-bold rounded-lg hover:bg-ult-border/60 transition disabled:opacity-50"
          >
            {submitting ? 'در حال ثبت...' : 'ذخیره به‌عنوان پیش‌فاکتور (پیش‌نویس)'}
          </button>
        </div>
      </form>
    </div>
  );
}