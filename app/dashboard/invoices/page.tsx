'use client';

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import Link from 'next/link';
import { X } from 'lucide-react';
import InvoiceEdit, { Invoice, InvoiceItem, InvoicePayment } from './InvoiceEdit';
import InvoiceRefund from './InvoiceRefund';

// ---------- Interfaces ----------
interface Customer {
  XID: string;
  fullname?: string;
  name: string;
}

interface InvoiceDetails {
  invoice: Invoice;
  items: InvoiceItem[];
  payments: InvoicePayment[];
}

export default function InvoiceListPage() {
  // ---------- State ----------
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ---------- Filters ----------
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // ---------- Expanded state ----------
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedDetails, setExpandedDetails] = useState<InvoiceDetails | null>(null);
  const [expandedLoading, setExpandedLoading] = useState(false);
  const [expandedError, setExpandedError] = useState<string | null>(null);

  // ---------- Modals ----------
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [editInvoiceDetails, setEditInvoiceDetails] = useState<InvoiceDetails | null>(null);
  const [refundInvoiceDetails, setRefundInvoiceDetails] = useState<InvoiceDetails | null>(null);

  // ---------- Delete state ----------
  const [deletingXid, setDeletingXid] = useState<string | null>(null);

  // ---------- Pagination ----------
  const [page, setPage] = useState(1);
  const itemsPerPage = 15;

  // ---------- Fetch invoices ----------
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const invRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'invoices',
          limit: 'all',
        });
        const invData = invRes.data.status === 'success' ? invRes.data.data : [];
        setInvoices(invData);

        const custRes = await axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'customers',
          limit: 'all',
        });
        const custData = custRes.data.status === 'success' ? custRes.data.data : [];
        setCustomers(custData);
      } catch (err) {
        console.error('❌ Error:', err);
        setError('خطا در دریافت داده‌ها');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ---------- Helpers ----------
  const getCustomerName = (xid: string) => {
    const cust = customers.find(c => c.XID === xid);
    if (cust) return cust.fullname || cust.name || 'مشتری';
    return xid;
  };

  // ---------- Fetch details ----------
  const fetchDetails = async (invoiceXid: string) => {
    setExpandedLoading(true);
    setExpandedError(null);

    try {
      const res = await axios.post(apiUrl('/invoices/read_invoice.php'), {
        invoice_xid: invoiceXid,
      });
      if (res.data.status === 'success') {
        setExpandedDetails({
          invoice: res.data.data.invoice,
          items: res.data.data.items,
          payments: res.data.data.payments,
        });
      } else {
        setExpandedError(res.data.message || 'خطا در دریافت جزئیات');
      }
    } catch (err) {
      console.error('❌ Error fetching details:', err);
      setExpandedError('خطا در دریافت جزئیات فاکتور');
    } finally {
      setExpandedLoading(false);
    }
  };

  const toggleExpand = (xid: string) => {
    if (expandedId === xid) {
      setExpandedId(null);
      setExpandedDetails(null);
      setExpandedError(null);
    } else {
      setExpandedId(xid);
      fetchDetails(xid);
    }
  };

  // ---------- Delete handler ----------
  const handleDelete = async (xid: string) => {
    if (!confirm('آیا از حذف این فاکتور مطمئن هستید؟ این عملیات غیرقابل بازگشت است.')) return;

    setDeletingXid(xid);
    try {
      const res = await axios.post(apiUrl('/invoices/delete_invoice.php'), {
        invoice_xid: xid,
      });
      if (res.data.status === 'success') {
        setInvoices(prev => prev.filter(inv => inv.XID !== xid));
        if (expandedId === xid) {
          setExpandedId(null);
          setExpandedDetails(null);
        }
        alert('فاکتور با موفقیت حذف شد.');
      } else {
        alert(res.data.message || 'خطا در حذف فاکتور.');
      }
    } catch (err) {
      console.error(err);
      alert('خطای شبکه. دوباره تلاش کنید.');
    } finally {
      setDeletingXid(null);
    }
  };

  // ---------- Modal handlers ----------
  const openEditModal = async (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowEditModal(true);
    try {
      const res = await axios.post(apiUrl('/invoices/read_invoice.php'), {
        invoice_xid: invoice.XID,
      });
      if (res.data.status === 'success') {
        setEditInvoiceDetails({
          invoice: res.data.data.invoice,
          items: res.data.data.items,
          payments: res.data.data.payments,
        });
      } else {
        setEditInvoiceDetails(null);
      }
    } catch (err) {
      console.error(err);
      setEditInvoiceDetails(null);
    }
  };

  const openRefundModal = async (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowRefundModal(true);
    // Fetch full details to get items
    try {
      const res = await axios.post(apiUrl('/invoices/read_invoice.php'), {
        invoice_xid: invoice.XID,
      });
      if (res.data.status === 'success') {
        setRefundInvoiceDetails({
          invoice: res.data.data.invoice,
          items: res.data.data.items,
          payments: res.data.data.payments,
        });
      } else {
        setRefundInvoiceDetails(null);
      }
    } catch (err) {
      console.error(err);
      setRefundInvoiceDetails(null);
    }
  };

  const closeModals = () => {
    setShowEditModal(false);
    setShowRefundModal(false);
    setSelectedInvoice(null);
    setEditInvoiceDetails(null);
    setRefundInvoiceDetails(null);
  };

  // ---------- Save / Refund callbacks ----------
  const handleEditSave = (updatedInvoice: Invoice) => {
    setInvoices(prev => prev.map(inv => inv.XID === updatedInvoice.XID ? updatedInvoice : inv));
    if (expandedDetails && expandedDetails.invoice.XID === updatedInvoice.XID) {
      setExpandedDetails(prev => prev ? { ...prev, invoice: updatedInvoice } : null);
    }
  };

  const handleRefundSuccess = async () => {
    const res = await axios.post(apiUrl('/CRUD/read.php'), {
      tableName: 'invoices',
      limit: 'all',
    });
    if (res.data.status === 'success') {
      setInvoices(res.data.data);
    }
  };

  // ---------- Filtering ----------
  const filteredInvoices = useMemo(() => {
    let filtered = invoices;
    if (filterStatus) {
      filtered = filtered.filter(inv => inv.status === filterStatus);
    }
    if (dateFrom) {
      filtered = filtered.filter(inv => inv.invoice_date >= dateFrom);
    }
    if (dateTo) {
      filtered = filtered.filter(inv => inv.invoice_date <= dateTo);
    }
    if (searchTerm) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(inv =>
        inv.invoice_number.toLowerCase().includes(term) ||
        getCustomerName(inv.customer_xid).toLowerCase().includes(term)
      );
    }
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return filtered;
  }, [invoices, filterStatus, dateFrom, dateTo, searchTerm, customers]);

  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const paginated = filteredInvoices.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const clearFilters = () => {
    setFilterStatus('');
    setDateFrom('');
    setDateTo('');
    setSearchTerm('');
    setPage(1);
  };

  const statusConfig: Record<string, { label: string; color: string }> = {
    draft: { label: 'پیش‌نویس', color: 'bg-ult-text-muted/20 text-ult-text-muted' },
    sent: { label: 'ارسال شده', color: 'bg-ult-brand/20 text-ult-brand' },
    paid: { label: 'پرداخت شده', color: 'bg-ult-success/20 text-ult-success' },
    partial: { label: 'بخشی پرداخت', color: 'bg-ult-warning/20 text-ult-warning' },
    overdue: { label: 'گذشته از موعد', color: 'bg-ult-error/20 text-ult-error' },
    cancelled: { label: 'لغو شده', color: 'bg-ult-border text-ult-text-muted' },
  };

  if (loading) return <div className="p-8 text-center text-ult-brand">در حال بارگذاری...</div>;
  if (error) return <div className="p-8 text-center text-ult-error">{error}</div>;

  return (
    <div dir="rtl" className="min-h-screen bg-ult-bg p-2 sm:p-4 md:p-6 text-ult-text-primary">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-ult-brand">فاکتورها</h1>
          <Link
            href="/dashboard/invoices/create"
            className="w-full sm:w-auto px-4 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition text-sm sm:text-base text-center"
          >
            + فاکتور جدید
          </Link>
        </div>

        {/* Search and Filter Toggle */}
        <div className="bg-ult-card rounded-2xl border border-ult-border p-3 sm:p-4 mb-3 sm:mb-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <input
              placeholder="جستجو در شماره فاکتور یا نام مشتری..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
            />
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="w-full sm:w-auto px-4 py-2 rounded-lg border border-ult-border bg-ult-bg text-ult-text-muted hover:text-ult-brand hover:border-ult-brand transition text-sm"
            >
              {showFilters ? '▼ پنهان کردن فیلترها' : '▶ نمایش فیلترها'}
            </button>
          </div>
        </div>

        {/* Filters accordion */}
        {showFilters && (
          <div className="bg-ult-card rounded-2xl border border-ult-border p-3 sm:p-4 mb-4 sm:mb-6 transition-all">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              >
                <option value="">همه وضعیت‌ها</option>
                {Object.entries(statusConfig).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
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
                  <th className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right">شماره</th>
                  <th className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right hidden xs:table-cell">تاریخ</th>
                  <th className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right hidden sm:table-cell">مشتری</th>
                  <th className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right hidden md:table-cell">نوع</th>
                  <th className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right hidden lg:table-cell">مجموع</th>
                  <th className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right">مانده</th>
                  <th className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right hidden sm:table-cell">وضعیت</th>
                  <th className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right">جزئیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ult-border-light">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-ult-text-muted">
                      هیچ فاکتوری یافت نشد.
                    </td>
                  </tr>
                ) : (
                  paginated.map((inv) => {
                    const isExpanded = expandedId === inv.XID;
                    const status = statusConfig[inv.status] || statusConfig.draft;
                    const balanceColor = inv.balance === 0 ? 'text-ult-success' : inv.balance > 0 ? 'text-ult-error' : 'text-ult-warning';
                    const balanceLabel = inv.balance === 0 ? 'تسویه' : inv.balance > 0 ? 'بدهی' : 'اعتبار';
                    return (
                      <React.Fragment key={inv.XID}>
                        <tr
                          className="hover:bg-ult-header/40 transition-colors cursor-pointer"
                          onClick={() => toggleExpand(inv.XID)}
                        >
                          <td className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right font-mono text-[10px] sm:text-xs">
                            {inv.invoice_number}
                          </td>
                          <td className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right hidden xs:table-cell text-[10px] sm:text-xs">
                            {new Date(inv.invoice_date).toLocaleDateString('fa-IR')}
                          </td>
                          <td className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right hidden sm:table-cell text-[10px] sm:text-xs">
                            {getCustomerName(inv.customer_xid)}
                          </td>
                          <td className="p-2 sm:p-3 md:p-4 whitespace-nowrap text-right hidden md:table-cell">
                            {inv.invoice_type === 'proforma' ? 'پیش‌فاکتور' : 'فاکتور'}
                          </td>
                          <td className="p-2 sm:p-3 md:p-4 font-mono text-right hidden lg:table-cell">
                            {inv.subtotal.toLocaleString()}
                          </td>
                          <td className={`p-2 sm:p-3 md:p-4 font-mono font-bold ${balanceColor} text-right text-[10px] sm:text-xs`}>
                            {inv.balance.toLocaleString()} {balanceLabel}
                          </td>
                          <td className="p-2 sm:p-3 md:p-4 text-right hidden sm:table-cell">
                            <span className={`px-2 py-1 rounded-full text-[8px] sm:text-[10px] font-bold ${status.color}`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="p-2 sm:p-3 md:p-4 text-right">
                            <span className="text-ult-text-muted text-[10px] sm:text-xs">
                              {isExpanded ? '▲' : '▼'}
                            </span>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-ult-bg/50">
                            <td colSpan={8} className="p-3 sm:p-4">
                              {expandedLoading ? (
                                <div className="text-center text-ult-text-muted text-sm">در حال بارگذاری...</div>
                              ) : expandedError ? (
                                <div className="text-center text-ult-error text-sm">{expandedError}</div>
                              ) : expandedDetails ? (
                                <div className="space-y-3 sm:space-y-4">
                                  {/* Items */}
                                  <div>
                                    <h4 className="text-sm font-bold text-ult-text-secondary mb-2">اقلام فاکتور</h4>
                                    <div className="overflow-x-auto">
                                      <table className="w-full text-right text-xs">
                                        <thead>
                                          <tr className="text-ult-text-muted border-b border-ult-border">
                                            <th className="p-1 sm:p-2">محصول</th>
                                            <th className="p-1 sm:p-2">تعداد</th>
                                            <th className="p-1 sm:p-2">قیمت واحد</th>
                                            <th className="p-1 sm:p-2">تخفیف</th>
                                            <th className="p-1 sm:p-2">مجموع</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {expandedDetails.items.length === 0 ? (
                                            <tr><td colSpan={5} className="p-2 text-ult-text-muted">هیچ آیتمی ثبت نشده</td></tr>
                                          ) : (
                                            expandedDetails.items.map((item, idx) => (
                                              <tr key={idx} className="border-b border-ult-border-light">
                                                <td className="p-1 sm:p-2">{item.product_name}</td>
                                                <td className="p-1 sm:p-2 font-mono">{item.quantity}</td>
                                                <td className="p-1 sm:p-2 font-mono">{item.unit_price.toLocaleString()}</td>
                                                <td className="p-1 sm:p-2 font-mono">{item.discount.toLocaleString()}</td>
                                                <td className="p-1 sm:p-2 font-mono font-bold">{item.total.toLocaleString()}</td>
                                              </tr>
                                            ))
                                          )}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>

                                  {/* Payments */}
                                  <div>
                                    <h4 className="text-sm font-bold text-ult-text-secondary mb-2">پرداخت‌ها</h4>
                                    <div className="overflow-x-auto">
                                      <table className="w-full text-right text-xs">
                                        <thead>
                                          <tr className="text-ult-text-muted border-b border-ult-border">
                                            <th className="p-1 sm:p-2">باکس</th>
                                            <th className="p-1 sm:p-2">مبلغ</th>
                                            <th className="p-1 sm:p-2">روش</th>
                                            <th className="p-1 sm:p-2">توضیحات</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {expandedDetails.payments.length === 0 ? (
                                            <tr><td colSpan={4} className="p-2 text-ult-text-muted">هیچ پرداختی ثبت نشده</td></tr>
                                          ) : (
                                            expandedDetails.payments.map((pay, idx) => (
                                              <tr key={idx} className="border-b border-ult-border-light">
                                                <td className="p-1 sm:p-2">{pay.account_display || pay.account_xid}</td>
                                                <td className="p-1 sm:p-2 font-mono">{pay.amount.toLocaleString()}</td>
                                                <td className="p-1 sm:p-2">
                                                  {pay.payment_method === 'cash' ? 'نقدی' : pay.payment_method === 'card' ? 'کارت' : 'انتقال'}
                                                </td>
                                                <td className="p-1 sm:p-2">{pay.notes || '—'}</td>
                                              </tr>
                                            ))
                                          )}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>

                                  <div className="text-xs text-ult-text-muted mt-1 sm:mt-2">
                                    <span className="font-bold">یادداشت:</span> {expandedDetails.invoice.notes || '—'}
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="flex flex-wrap gap-2 pt-2 border-t border-ult-border/50">
                                    <button
                                      onClick={() => openEditModal(expandedDetails.invoice)}
                                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-ult-brand/20 text-ult-brand hover:bg-ult-brand/30 transition"
                                    >
                                      ✏️ ویرایش
                                    </button>
                                    <button
                                      onClick={() => openRefundModal(expandedDetails.invoice)}
                                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-ult-warning/20 text-ult-warning hover:bg-ult-warning/30 transition"
                                    >
                                      ↩️ بازگشت کالا
                                    </button>
                                    <button
                                      onClick={() => handleDelete(expandedDetails.invoice.XID)}
                                      disabled={deletingXid === expandedDetails.invoice.XID}
                                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-ult-error/20 text-ult-error hover:bg-ult-error/30 transition disabled:opacity-50"
                                    >
                                      {deletingXid === expandedDetails.invoice.XID ? 'در حال حذف...' : '🗑️ حذف'}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center text-ult-text-muted text-sm">داده‌ای یافت نشد</div>
                              )}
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
            <div className="flex justify-center items-center gap-2 p-3 sm:p-4 border-t border-ult-border-light flex-wrap">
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

      {/* --- Modals --- */}
      {showEditModal && selectedInvoice && editInvoiceDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-ult-card rounded-2xl border border-ult-border shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-ult-card z-10">
              <h3 className="text-lg font-bold text-ult-brand">ویرایش فاکتور</h3>
              <button onClick={closeModals} className="text-ult-text-muted hover:text-ult-text-primary">
                <X className="h-6 w-6" />
              </button>
            </div>
            <InvoiceEdit
              invoice={editInvoiceDetails.invoice}
              items={editInvoiceDetails.items}
              payments={editInvoiceDetails.payments}
              onClose={closeModals}
              onSave={handleEditSave}
            />
          </div>
        </div>
      )}

      {showRefundModal && selectedInvoice && refundInvoiceDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-ult-card rounded-2xl border border-ult-border shadow-2xl w-full max-w-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-ult-brand">بازگشت کالا</h3>
              <button onClick={closeModals} className="text-ult-text-muted hover:text-ult-text-primary">
                <X className="h-6 w-6" />
              </button>
            </div>
            <InvoiceRefund
              invoice={{
                ...refundInvoiceDetails.invoice,
                items: refundInvoiceDetails.items,
              }}
              onClose={closeModals}
              onRefund={handleRefundSuccess}
            />
          </div>
        </div>
      )}
    </div>
  );
}