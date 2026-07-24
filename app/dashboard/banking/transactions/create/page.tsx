// app/dashboard/banking/transactions/create/page.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';

// ---------- Interfaces ----------
interface Account {
  XID?: string | number;
  id?: number;
  account_name: string;
  bank_name: string;
  liquidity: number;
}

interface Customer {
  XID?: string | number;
  id?: number;
  fullname?: string;
  name?: string;
  phone?: string;
  debt?: number;
  credit?: number;
  company?: string;
}

type PartyType = 'account' | 'customer';

// ---------- Helpers ----------
function getId(item: unknown): string | number | null {
  if (!item || typeof item !== 'object') return null;
  if ('XID' in item && item.XID != null) return item.XID as string | number;
  if ('xid' in item && item.xid != null) return item.xid as string | number;
  if ('id' in item && item.id != null) return item.id as number;
  if ('ID' in item && item.ID != null) return item.ID as string | number;
  return null;
}

function getDisplayName(customer: Customer): string {
  return customer.fullname || customer.name || 'مشتری';
}

function getDisplayPhone(customer: Customer): string {
  return customer.phone || '—';
}

function getDisplayDebt(customer: Customer): string {
  return customer.debt !== undefined ? customer.debt.toLocaleString() : '—';
}

function getDisplayCredit(customer: Customer): string {
  return customer.credit !== undefined ? customer.credit.toLocaleString() : '—';
}

export default function CreateTransactionPage() {
  // ---------- State ----------
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Source
  const [sourceType, setSourceType] = useState<PartyType>('account');
  const [sourceAccountId, setSourceAccountId] = useState<string | ''>('');
  const [sourceCustomerId, setSourceCustomerId] = useState<string | ''>('');
  const [sourceCustomerSearch, setSourceCustomerSearch] = useState('');

  // Destination
  const [destinationType, setDestinationType] = useState<PartyType>('account');
  const [destinationAccountId, setDestinationAccountId] = useState<string | ''>('');
  const [destinationCustomerId, setDestinationCustomerId] = useState<string | ''>('');
  const [destinationCustomerSearch, setDestinationCustomerSearch] = useState('');

  // Amount & Reason
  const [amount, setAmount] = useState<number | ''>('');
  const [reason, setReason] = useState('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');

  const reasonInputRef = useRef<HTMLInputElement>(null);

  // ---------- Fetch data ----------
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Accounts
        console.log('🔄 [1/3] Fetching accounts...');
        const accRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'banking_account',
          limit: 'all',
        });
        console.log('📦 [1/3] Raw accounts response:', accRes.data);
        let accData: Account[] = [];
        if (accRes.data.status === 'success') {
          accData = accRes.data.data || [];
          console.log(`✅ [1/3] Accounts fetched: ${accData.length}`);
        }
        const validAccounts = accData.filter(acc => getId(acc) != null);
        setAccounts(validAccounts);

        // 2. Customers
        console.log('🔄 [2/3] Fetching customers...');
        let custData: Customer[] = [];
        try {
          const custRes = await axios.post(apiUrl('/CRUD/read.php'), {
            tableName: 'customers',
            limit: 'all',
          });
          console.log('📦 [2/3] Raw customers response:', custRes.data);
          if (custRes.data.status === 'success') {
            custData = custRes.data.data || [];
          }
        } catch {
          console.warn('⚠️ [2/3] "customers" failed, trying "customer"...');
          const custRes2 = await axios.post(apiUrl('/CRUD/read.php'), {
            tableName: 'customer',
            limit: 'all',
          });
          if (custRes2.data.status === 'success') {
            custData = custRes2.data.data || [];
          }
        }
        console.log(`✅ [2/3] Customers fetched: ${custData.length}`);
        if (custData.length > 0) {
          console.log('🔍 [2/3] First customer keys:', Object.keys(custData[0]));
          console.log('🔍 [2/3] First customer object:', custData[0]);
        }
        const validCustomers = custData.filter(c => getId(c) != null);
        setCustomers(validCustomers);

        // 3. Reasons
        console.log('🔄 [3/3] Fetching reasons...');
        const reasonRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'banking_transactions',
          limit: 'all',
        });
        let reasonList: string[] = [];
        if (reasonRes.data.status === 'success') {
          const txData = reasonRes.data.data || [];
          const reasonSet = new Set<string>();
          txData.forEach((t: any) => { if (t.reason) reasonSet.add(t.reason); });
          reasonList = Array.from(reasonSet);
        }
        console.log(`✅ [3/3] Reasons: ${reasonList.length}`, reasonList);
        setReasons(reasonList);

      } catch (error) {
        console.error('❌ Error:', error);
        setAccounts([]);
        setCustomers([]);
        setReasons([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ---------- Helpers ----------
  const getSourceLabel = () => {
    if (sourceType === 'account') {
      const acc = accounts.find(a => String(getId(a)) === sourceAccountId);
      return acc ? `${acc.account_name} (${acc.bank_name})` : '—';
    } else {
      const cust = customers.find(c => String(getId(c)) === sourceCustomerId);
      return cust ? getDisplayName(cust) : '—';
    }
  };

  const getDestinationLabel = () => {
    if (destinationType === 'account') {
      const acc = accounts.find(a => String(getId(a)) === destinationAccountId);
      return acc ? `${acc.account_name} (${acc.bank_name})` : '—';
    } else {
      const cust = customers.find(c => String(getId(c)) === destinationCustomerId);
      return cust ? getDisplayName(cust) : '—';
    }
  };

  const getSourceBalance = () => {
    if (sourceType === 'account') {
      const acc = accounts.find(a => String(getId(a)) === sourceAccountId);
      return acc ? acc.liquidity : 0;
    }
    return null;
  };

  // Get selected customer for info display
  const getSelectedSourceCustomer = () => {
    if (sourceType !== 'customer' || !sourceCustomerId) return null;
    return customers.find(c => String(getId(c)) === sourceCustomerId) || null;
  };

  const getSelectedDestinationCustomer = () => {
    if (destinationType !== 'customer' || !destinationCustomerId) return null;
    return customers.find(c => String(getId(c)) === destinationCustomerId) || null;
  };

  // ---------- Customer search helpers ----------
  const getCustomerIdBySearch = (search: string): string | null => {
    const trimmed = search.trim().toLowerCase();
    const found = customers.find(c => {
      const name = getDisplayName(c).toLowerCase();
      const phone = (c.phone || '').toLowerCase();
      return name.includes(trimmed) || phone.includes(trimmed);
    });
    return found ? String(getId(found)) : null;
  };

  const getCustomerDisplayValue = (customer: Customer): string => {
    const name = getDisplayName(customer);
    const phone = customer.phone || '';
    return phone ? `${name} (${phone})` : name;
  };

  // ---------- Submit ----------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    if (!amount || amount <= 0) {
      setMessage({ type: 'error', text: 'مبلغ را وارد کنید.' });
      setSubmitting(false);
      return;
    }
    if (!reason.trim()) {
      setMessage({ type: 'error', text: 'دلیل تراکنش را وارد کنید.' });
      setSubmitting(false);
      return;
    }

    let sourceId = '';
    if (sourceType === 'account') {
      if (!sourceAccountId) {
        setMessage({ type: 'error', text: 'منبع (حساب) را انتخاب کنید.' });
        setSubmitting(false);
        return;
      }
      sourceId = sourceAccountId;
    } else {
      if (!sourceCustomerId) {
        setMessage({ type: 'error', text: 'منبع (مشتری) را انتخاب کنید.' });
        setSubmitting(false);
        return;
      }
      sourceId = sourceCustomerId;
    }

    let destId = '';
    if (destinationType === 'account') {
      if (!destinationAccountId) {
        setMessage({ type: 'error', text: 'مقصد (حساب) را انتخاب کنید.' });
        setSubmitting(false);
        return;
      }
      destId = destinationAccountId;
    } else {
      if (!destinationCustomerId) {
        setMessage({ type: 'error', text: 'مقصد (مشتری) را انتخاب کنید.' });
        setSubmitting(false);
        return;
      }
      destId = destinationCustomerId;
    }

    if (sourceType === 'account' && destinationType === 'account' && sourceId === destId) {
      setMessage({ type: 'error', text: 'منبع و مقصد نمی‌توانند یکسان باشند.' });
      setSubmitting(false);
      return;
    }

    const payload = {
      source_type: sourceType,
      source_id: sourceId,
      destination_type: destinationType,
      destination_id: destId,
      amount: Number(amount),
      reason: reason.trim(),
      reference: reference.trim() || null,
      notes: notes.trim() || null,
    };

    console.log('📤 Submitting:', JSON.stringify(payload, null, 2));

    try {
      const res = await axios.post(apiUrl('/CRUD/create_transaction.php'), payload);
      console.log('📥 Response:', res.data);
      if (res.data.status === 'success') {
        setMessage({ type: 'success', text: 'تراکنش با موفقیت ثبت شد.' });
        setSourceAccountId('');
        setSourceCustomerId('');
        setSourceCustomerSearch('');
        setDestinationAccountId('');
        setDestinationCustomerId('');
        setDestinationCustomerSearch('');
        setAmount('');
        setReason('');
        setReference('');
        setNotes('');
        if (!reasons.includes(reason.trim())) {
          setReasons(prev => [...prev, reason.trim()]);
        }
      } else {
        setMessage({ type: 'error', text: res.data.message || 'خطا در ثبت تراکنش.' });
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

  // Source customer info
  const sourceCustomer = getSelectedSourceCustomer();
  const destCustomer = getSelectedDestinationCustomer();

  return (
    <div dir="rtl" className="max-w-4xl mx-auto p-4 sm:p-6 bg-ult-card rounded-2xl border border-ult-border shadow-xl">
      <h2 className="text-xl font-bold text-ult-brand mb-6">ثبت تراکنش جدید</h2>

      {message && (
        <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* منبع و مقصد */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">منبع و مقصد</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Source */}
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">
                منبع <span className="text-ult-error">*</span>
              </label>
              <div className="flex flex-col gap-2">
                <select
                  value={sourceType}
                  onChange={(e) => {
                    setSourceType(e.target.value as PartyType);
                    setSourceCustomerId('');
                    setSourceCustomerSearch('');
                  }}
                  className="p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                >
                  <option value="account">حساب داخلی</option>
                  <option value="customer">مشتری / شخص</option>
                </select>

                {sourceType === 'account' ? (
                  <select
                    value={sourceAccountId}
                    onChange={(e) => setSourceAccountId(e.target.value)}
                    required
                    className="p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                  >
                    <option value="">انتخاب حساب</option>
                    {accounts.map(acc => {
                      const id = getId(acc);
                      if (!id) return null;
                      return (
                        <option key={`src-acc-${id}`} value={String(id)}>
                          {acc.account_name} ({acc.bank_name}) - {acc.liquidity.toLocaleString()}
                        </option>
                      );
                    }).filter(Boolean)}
                  </select>
                ) : (
                  <div>
                    <input
                      type="text"
                      list="source-customer-list"
                      value={sourceCustomerSearch}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSourceCustomerSearch(val);
                        const foundId = getCustomerIdBySearch(val);
                        setSourceCustomerId(foundId || '');
                      }}
                      placeholder="جستجو با نام یا شماره تلفن..."
                      className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    />
                    <datalist id="source-customer-list">
                      {customers.map(cust => {
                        const id = getId(cust);
                        if (!id) return null;
                        return (
                          <option key={`src-cust-${id}`} value={getCustomerDisplayValue(cust)} />
                        );
                      }).filter(Boolean)}
                    </datalist>
                  </div>
                )}

                {sourceType === 'account' && sourceAccountId && (
                  <div className="text-xs text-ult-text-muted">
                    موجودی: {getSourceBalance()?.toLocaleString() || 0}
                  </div>
                )}

                {/* Source customer info card */}
                {sourceType === 'customer' && sourceCustomer && (
                  <div className="mt-2 p-3 bg-ult-card rounded-lg border border-ult-border">
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-ult-text-muted">نام:</span>
                        <span className="font-bold">{getDisplayName(sourceCustomer)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ult-text-muted">تلفن:</span>
                        <span className="font-mono">{getDisplayPhone(sourceCustomer)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ult-text-muted">بدهی:</span>
                        <span className="text-ult-error font-bold">{getDisplayDebt(sourceCustomer)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ult-text-muted">اعتبار:</span>
                        <span className="text-ult-success font-bold">{getDisplayCredit(sourceCustomer)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Destination */}
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">
                مقصد <span className="text-ult-error">*</span>
              </label>
              <div className="flex flex-col gap-2">
                <select
                  value={destinationType}
                  onChange={(e) => {
                    setDestinationType(e.target.value as PartyType);
                    setDestinationCustomerId('');
                    setDestinationCustomerSearch('');
                  }}
                  className="p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                >
                  <option value="account">حساب داخلی</option>
                  <option value="customer">مشتری / شخص</option>
                </select>

                {destinationType === 'account' ? (
                  <select
                    value={destinationAccountId}
                    onChange={(e) => setDestinationAccountId(e.target.value)}
                    required
                    className="p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                  >
                    <option value="">انتخاب حساب</option>
                    {accounts
                      .filter(acc => {
                        const id = getId(acc);
                        return id != null && String(id) !== sourceAccountId;
                      })
                      .map(acc => {
                        const id = getId(acc);
                        if (!id) return null;
                        return (
                          <option key={`dest-acc-${id}`} value={String(id)}>
                            {acc.account_name} ({acc.bank_name})
                          </option>
                        );
                      }).filter(Boolean)}
                  </select>
                ) : (
                  <div>
                    <input
                      type="text"
                      list="dest-customer-list"
                      value={destinationCustomerSearch}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDestinationCustomerSearch(val);
                        const foundId = getCustomerIdBySearch(val);
                        setDestinationCustomerId(foundId || '');
                      }}
                      placeholder="جستجو با نام یا شماره تلفن..."
                      className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
                    />
                    <datalist id="dest-customer-list">
                      {customers.map(cust => {
                        const id = getId(cust);
                        if (!id) return null;
                        return (
                          <option key={`dest-cust-${id}`} value={getCustomerDisplayValue(cust)} />
                        );
                      }).filter(Boolean)}
                    </datalist>
                  </div>
                )}

                {/* Destination customer info card */}
                {destinationType === 'customer' && destCustomer && (
                  <div className="mt-2 p-3 bg-ult-card rounded-lg border border-ult-border">
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-ult-text-muted">نام:</span>
                        <span className="font-bold">{getDisplayName(destCustomer)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ult-text-muted">تلفن:</span>
                        <span className="font-mono">{getDisplayPhone(destCustomer)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ult-text-muted">بدهی:</span>
                        <span className="text-ult-error font-bold">{getDisplayDebt(destCustomer)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ult-text-muted">اعتبار:</span>
                        <span className="text-ult-success font-bold">{getDisplayCredit(destCustomer)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-3 p-3 bg-ult-card rounded-lg border border-ult-border text-xs text-ult-text-muted">
            <span className="font-bold">خلاصه:</span> از {getSourceLabel()} به {getDestinationLabel()}
          </div>
        </div>

        {/* مبلغ و دلیل */}
        <div className="bg-ult-bg/30 p-4 rounded-xl border border-ult-border/50">
          <h3 className="text-sm font-bold text-ult-text-secondary mb-3">جزئیات</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">
                مبلغ <span className="text-ult-error">*</span>
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                min="0"
                required
                placeholder="۰"
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
              />
            </div>
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">
                دلیل تراکنش <span className="text-ult-error">*</span>
              </label>
              <input
                ref={reasonInputRef}
                type="text"
                list="reason-list"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                placeholder="مثلاً: اجاره، حقوق، خرید..."
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
              />
              <datalist id="reason-list">
                {reasons.map((r, i) => <option key={`reason-${i}`} value={r} />)}
              </datalist>
              <div className="text-[10px] text-ult-text-muted mt-1">
                می‌توانید تایپ کنید یا از لیست انتخاب کنید.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-ult-text-secondary text-sm font-bold mb-1">شماره مرجع (اختیاری)</label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="شماره فاکتور، چک، ..."
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">یادداشت (اختیاری)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="توضیحات تکمیلی..."
              className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-primary outline-none focus:border-ult-brand"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
        >
          {submitting ? 'در حال ثبت...' : 'ثبت تراکنش'}
        </button>
      </form>
    </div>
  );
}