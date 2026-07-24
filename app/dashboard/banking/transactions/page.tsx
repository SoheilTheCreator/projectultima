// app/dashboard/banking/transactions/page.tsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import Link from 'next/link';

// ---------- Interfaces ----------
interface Transaction {
  id: number;
  source_type: 'account' | 'customer';
  source_id: string;        // XID (string)
  destination_type: 'account' | 'customer';
  destination_id: string;   // XID (string)
  amount: number;
  reason: string;
  reference: string | null;
  notes: string | null;
  created_at: string;
}

interface Account {
  XID: string;
  account_name: string;
  bank_name: string;
}

interface Customer {
  XID: string;
  name: string;
  fullname?: string;
  phone?: string;
  company?: string;
}

export default function TransactionListPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterReason, setFilterReason] = useState<string>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // UI
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const itemsPerPage = 15;

  // ---------- Fetch data ----------
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const txRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'banking_transactions',
          limit: 'all',
        });
        const txData = txRes.data.status === 'success' ? txRes.data.data : [];
        setTransactions(txData);

        const accRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'banking_account',
          limit: 'all',
        });
        const accData = accRes.data.status === 'success' ? accRes.data.data : [];
        setAccounts(accData);

        const custRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'customers',
          limit: 'all',
        });
        const custData = custRes.data.status === 'success' ? custRes.data.data : [];
        setCustomers(custData);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('خطا در دریافت داده‌ها');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ---------- Helpers ----------
  const getPartyName = (type: 'account' | 'customer', id: string): string => {
    if (type === 'account') {
      const acc = accounts.find(a => a.XID === id);
      return acc ? `${acc.account_name} (${acc.bank_name})` : `حساب #${id}`;
    } else {
      const cust = customers.find(c => c.XID === id);
      if (cust) {
        return cust.fullname || cust.name || 'مشتری';
      }
      return `مشتری #${id}`;
    }
  };

  const getAmountSign = (tx: Transaction): string => {
    if (tx.source_type === 'account') return '-';
    if (tx.destination_type === 'account') return '+';
    return '↔';
  };

  const getAmountColor = (sign: string) => {
    if (sign === '-') return 'text-ult-error';
    if (sign === '+') return 'text-ult-success';
    return 'text-ult-brand';
  };

  // ---------- Filtering & Pagination ----------
  const filteredTransactions = useMemo(() => {
    let filtered = transactions;
    if (filterReason) {
      filtered = filtered.filter(tx => tx.reason === filterReason);
    }
    if (dateFrom) {
      filtered = filtered.filter(tx => tx.created_at >= dateFrom);
    }
    if (dateTo) {
      filtered = filtered.filter(tx => tx.created_at <= dateTo);
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(tx => {
        const sourceName = getPartyName(tx.source_type, tx.source_id).toLowerCase();
        const destName = getPartyName(tx.destination_type, tx.destination_id).toLowerCase();
        return (
          tx.reason.toLowerCase().includes(term) ||
          (tx.notes && tx.notes.toLowerCase().includes(term)) ||
          sourceName.includes(term) ||
          destName.includes(term)
        );
      });
    }
    return filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [transactions, filterReason, dateFrom, dateTo, searchTerm, accounts, customers]);

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginated = filteredTransactions.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const uniqueReasons = useMemo(() => {
    const reasons = new Set<string>();
    transactions.forEach(tx => reasons.add(tx.reason));
    return Array.from(reasons).sort();
  }, [transactions]);

  const clearFilters = () => {
    setFilterReason('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  if (loading) return <div className="p-8 text-center text-ult-brand">در حال بارگذاری...</div>;
  if (error) return <div className="p-8 text-center text-ult-error">{error}</div>;

  return (
    <div dir="rtl" className="min-h-screen bg-ult-bg p-4 sm:p-6 text-ult-text-primary">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-ult-brand">تراکنش‌های مالی</h1>
          <Link
            href="/dashboard/banking/transactions/create"
            className="px-4 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition text-sm sm:text-base whitespace-nowrap"
          >
            + تراکنش جدید
          </Link>
        </div>

        {/* Search + Filter toggle */}
        <div className="bg-ult-card rounded-2xl border border-ult-border p-4 mb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              placeholder="جستجو در تراکنش‌ها..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
            />
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-muted hover:text-ult-brand hover:border-ult-brand transition text-sm whitespace-nowrap"
            >
              {showFilters ? '▼ پنهان کردن فیلترها' : '▶ نمایش فیلترها'}
            </button>
          </div>
        </div>

        {/* Filters accordion */}
        {showFilters && (
          <div className="bg-ult-card rounded-2xl border border-ult-border p-4 mb-6 transition-all">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={filterReason}
                onChange={(e) => setFilterReason(e.target.value)}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              >
                <option value="">همه دلایل</option>
                {uniqueReasons.map(reason => (
                  <option key={reason} value={reason}>{reason}</option>
                ))}
              </select>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              />
              <button
                onClick={clearFilters}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-muted hover:text-ult-brand hover:border-ult-brand transition text-sm"
              >
                پاک کردن فیلترها
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="rounded-2xl border border-ult-border bg-ult-card shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="bg-ult-header text-ult-text-secondary border-b border-ult-border font-black">
                  <th className="p-3 sm:p-4 whitespace-nowrap text-right">تاریخ</th>
                  <th className="p-3 sm:p-4 whitespace-nowrap text-right">دلیل</th>
                  <th className="p-3 sm:p-4 whitespace-nowrap text-right">از</th>
                  <th className="p-3 sm:p-4 whitespace-nowrap text-right">به</th>
                  <th className="p-3 sm:p-4 whitespace-nowrap text-right">مبلغ</th>
                  <th className="p-3 sm:p-4 whitespace-nowrap text-right">جزئیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ult-border-light">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-ult-text-muted">
                      هیچ تراکنشی یافت نشد.
                    </td>
                  </tr>
                ) : (
                  paginated.map((tx,i) => {
                    const sign = getAmountSign(tx);
                    const amountColor = getAmountColor(sign);
                    const isExpanded = expandedId === tx.id;
                    return (
                      <React.Fragment key={tx.id + "-" + i}>
                        {/* Main row */}
                        <tr
                          className="hover:bg-ult-header/40 transition-colors cursor-pointer"
                          onClick={() => setExpandedId(isExpanded ? null : tx.id)}
                        >
                          <td className="p-3 sm:p-4 whitespace-nowrap text-right">
                            {new Date(tx.created_at).toLocaleDateString('fa-IR')}
                          </td>
                          <td className="p-3 sm:p-4 text-right">{tx.reason}</td>
                          <td className="p-3 sm:p-4 text-right">
                            {getPartyName(tx.source_type, tx.source_id)}
                          </td>
                          <td className="p-3 sm:p-4 text-right">
                            {getPartyName(tx.destination_type, tx.destination_id)}
                          </td>
                          <td className={`p-3 sm:p-4 font-mono font-bold ${amountColor} text-right`}>
                            {sign} {tx.amount.toLocaleString()}
                          </td>
                          <td className="p-3 sm:p-4 text-right">
                            <span className="text-ult-text-muted text-xs">
                              {isExpanded ? '▲' : '▼'}
                            </span>
                          </td>
                        </tr>

                        {/* Expanded details */}
                        {isExpanded && (
                          <tr className="bg-ult-bg/50">
                            <td colSpan={6} className="p-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div>
                                  <span className="font-bold text-ult-text-secondary">شماره تراکنش:</span> {tx.id}
                                </div>
                                <div>
                                  <span className="font-bold text-ult-text-secondary">تاریخ کامل:</span> {new Date(tx.created_at).toLocaleString('fa-IR')}
                                </div>
                                <div className="sm:col-span-2">
                                  <span className="font-bold text-ult-text-secondary">مرجع:</span> {tx.reference || '—'}
                                </div>
                                <div className="sm:col-span-2">
                                  <span className="font-bold text-ult-text-secondary">یادداشت:</span> {tx.notes || '—'}
                                </div>
                                <div className="sm:col-span-2">
                                  <span className="font-bold text-ult-text-secondary">منبع (XID):</span> {tx.source_id}
                                </div>
                                <div className="sm:col-span-2">
                                  <span className="font-bold text-ult-text-secondary">مقصد (XID):</span> {tx.destination_id}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 p-4 border-t border-ult-border-light flex-wrap">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded-lg border border-ult-border hover:bg-ult-header/40 disabled:opacity-50 text-sm"
              >
                قبلی
              </button>
              <span className="text-sm">
                صفحه {page} از {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded-lg border border-ult-border hover:bg-ult-header/40 disabled:opacity-50 text-sm"
              >
                بعدی
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}