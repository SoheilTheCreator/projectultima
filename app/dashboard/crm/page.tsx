'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config'; 
import CrmView from './CrmView';       

export default function CRMViewPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cancelTokenSource = axios.CancelToken.source();

    const loadCustomerData = async () => {
      try {
        setLoading(true);
        setError(null);

        const targetUrl = apiUrl('/CRUD/read.php');

        // Execute unified POST handshake sending body instructions
        const response = await axios.post(
          targetUrl,
          {
            tableName: 'customers', // Direct engine table parameter mapping
            page: 1,
            limit: 200,             
          },
          {
            headers: { 'Content-Type': 'application/json' },
            cancelToken: cancelTokenSource.token,
            timeout: 12000,
          }
        );

        const payload = response.data;

        // Extract and verify universal structure array signature
        if (payload && payload.status === 'success' && Array.isArray(payload.data)) {
          setCustomers(payload.data);
        } else {
          throw new Error(payload?.message || 'ساختار پاسخ ارسالی از سمت سرور معتبر نیست.');
        }

      } catch (err: any) {
        if (axios.isCancel(err)) {
          console.log('Axios task aborted safely.');
          return;
        }
        console.error('System Pipeline Diagnostic Fail:', err);
        const serverErrorMessage = err.response?.data?.message || err.message;
        setError(serverErrorMessage || 'خطا در ارتباط با واحد پردازش مرکزی سرور.');
      } finally {
        setLoading(false);
      }
    };

    loadCustomerData();

    return () => {
      cancelTokenSource.cancel();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] w-full items-center justify-center" dir="rtl">
        <div className="flex flex-col items-center gap-4 text-ult-text-secondary">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-ult-brand border-t-transparent" />
          <span className="text-xs font-black tracking-wide">در حال بازیابی اطلاعات با متد ایمن...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div dir="rtl" className="flex min-h-[60vh] w-full items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-ult-error/30 bg-ult-error-bg p-6 text-center shadow-2xl">
          <h4 className="text-sm font-black text-ult-error mb-2">خطا در فرآیند دریافت داده‌ها</h4>
          <p className="text-xs text-ult-text-secondary leading-relaxed mb-4 font-mono">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="rounded-xl bg-ult-error px-5 py-2.5 text-xs font-black text-white transition-all active:scale-95 hover:bg-ult-error/90 cursor-pointer shadow-md"
          >
            تلاش مجدد اتصال
          </button>
        </div>
      </div>
    );
  }

  return <CrmView customers={customers} isLoading={false} />;
}