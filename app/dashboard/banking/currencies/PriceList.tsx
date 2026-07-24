"use client";

import React, { useState, useMemo } from "react";
import CurrencyConverter from "./CurrencyConvertor";

// ---------- Type Definitions ----------
interface Currency {
  code: string;
  currency: string;
  sell: string;
  buy: string;
}

interface ApiResponse {
  status: number;
  result: {
    currencies: Currency[];
    gold: { ounce: string; gram: string; mithqal: string };
    coins: Array<{ coin: string; sell: string; buy: string }>;
  };
}

// ---------- Cache ----------
const CACHE_KEY = "priceboard_cache";
const CACHE_TTL = 5 * 60 * 1000;

const loadFromCache = (): ApiResponse | null => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const parsed = JSON.parse(cached);
    if (Date.now() - parsed.timestamp < CACHE_TTL) return parsed.data;
    localStorage.removeItem(CACHE_KEY);
    return null;
  } catch {
    return null;
  }
};

const saveToCache = (data: ApiResponse) => {
  localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
};

// ---------- Component ----------
const PriceBoard: React.FC = () => {
  const [data, setData] = useState<ApiResponse | null>(loadFromCache);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        "https://api.majidapi.ir/price/bonbast?token=rbptvf9rhiwgygc:kvTduHdg3dgv6UuTqqvG"
      );
      if (res.status === 429) throw new Error("محدودیت درخواست (۴۲۹). لحظاتی بعد تلاش کنید.");
      if (!res.ok) throw new Error(`خطا! وضعیت: ${res.status}`);
      const json = await res.json();
      if (json.status !== 200) throw new Error("پاسخ سرور نامعتبر است.");
      setData(json);
      saveToCache(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت داده");
    } finally {
      setLoading(false);
    }
  };

  const currencies = data?.result?.currencies || [];

  const filteredCurrencies = useMemo(() => {
    if (!searchTerm.trim()) return currencies;
    const term = searchTerm.toLowerCase().trim();
    return currencies.filter(
      (c) =>
        c.code.toLowerCase().includes(term) ||
        c.currency.toLowerCase().includes(term)
    );
  }, [currencies, searchTerm]);

  const formatNumber = (num: string) =>
    parseInt(num.replace(/,/g, "")).toLocaleString("en-US");

  return (
    <div className="max-w-6xl mx-auto p-4" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 bg-ult-card p-4 rounded-lg shadow-md border border-ult-border">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <h1 className="text-xl font-bold text-ult-text-primary">💰 نرخ‌های ارز</h1>
          <button
            onClick={fetchData}
            disabled={loading}
            className="px-4 py-2 bg-ult-brand text-white rounded-lg hover:bg-ult-brand-dark disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium flex items-center gap-2 transition"
          >
            {loading ? (
              <>
                <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                در حال بارگذاری...
              </>
            ) : (
              "🔄 بروزرسانی"
            )}
          </button>
        </div>
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="🔍 جستجو بر اساس کد یا نام..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 bg-ult-bg text-ult-text-primary border border-ult-border rounded-lg focus:ring-2 focus:ring-ult-brand focus:outline-none text-sm placeholder:text-ult-text-muted"
          />
        </div>
      </div>

      {/* Errors */}
      {error && (
        <div className="bg-ult-error-bg border border-ult-error text-ult-error p-4 rounded-lg mb-6 text-center">
          ❌ {error}
          <button
            onClick={fetchData}
            className="mr-4 px-3 py-1 bg-ult-brand text-white rounded hover:bg-ult-brand-dark text-sm"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Empty State */}
      {!data && !loading && !error && (
        <div className="bg-ult-card rounded-lg shadow-md p-12 text-center border border-ult-border">
          <p className="text-ult-text-primary text-lg mb-2">📭 هنوز داده‌ای بارگذاری نشده است.</p>
          <p className="text-ult-text-muted text-sm mb-4">
            برای دریافت نرخ‌های لحظه‌ای، دکمه <span className="font-semibold text-ult-brand">بروزرسانی</span> را بزنید.
          </p>
          <button
            onClick={fetchData}
            className="px-6 py-2 bg-ult-brand text-white rounded-lg hover:bg-ult-brand-dark transition"
          >
            🔄 بارگذاری نرخ‌ها
          </button>
        </div>
      )}

      {/* Data Table */}
      {data && (
        <>
          <div className="bg-ult-card rounded-lg shadow-md overflow-hidden border border-ult-border mb-8">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ult-primary-bg text-ult-text-secondary border-b border-ult-border">
                  <tr>
                    <th className="px-6 py-3 text-right">کد</th>
                    <th className="px-6 py-3 text-right">واحد پول</th>
                    <th className="px-6 py-3 text-left">فروش (ریال)</th>
                    <th className="px-6 py-3 text-left">خرید (ریال)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ult-border-light">
                  {filteredCurrencies.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-ult-text-muted">
                        ارزی با این مشخصات یافت نشد.
                      </td>
                    </tr>
                  ) : (
                    filteredCurrencies.map((c) => (
                      <tr key={c.code} className="hover:bg-ult-primary-bg/30 transition">
                        <td className="px-6 py-3 font-mono font-bold text-ult-brand">{c.code}</td>
                        <td className="px-6 py-3 text-ult-text-primary">{c.currency}</td>
                        <td className="px-6 py-3 text-left font-mono text-ult-text-primary">
                          {formatNumber(c.sell)}
                        </td>
                        <td className="px-6 py-3 text-left font-mono text-ult-text-secondary">
                          {formatNumber(c.buy)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-2 text-xs text-ult-text-muted bg-ult-bg border-t border-ult-border-light">
              نمایش {filteredCurrencies.length} از {currencies.length} ارز
              {loading && " (در حال بروزرسانی...)"}
            </div>
          </div>

          {/* Converter */}
          <CurrencyConverter currencies={currencies} />
        </>
      )}
    </div>
  );
};

export default PriceBoard;