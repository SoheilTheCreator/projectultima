"use client";

import React, { useMemo, useState } from "react";

interface Currency {
  code: string;
  currency: string;
  sell: string;
  buy: string;
}

interface CurrencyConverterProps {
  currencies: Currency[];
}

const CurrencyConverter: React.FC<CurrencyConverterProps> = ({ currencies }) => {
  const [fromCurrency, setFromCurrency] = useState<string>("USD");
  const [toCurrency, setToCurrency] = useState<string>("TOMAN");
  const [fromAmount, setFromAmount] = useState<number>(1000);
  const [flatFee, setFlatFee] = useState<number>(0);
  const [percentFee, setPercentFee] = useState<number>(0);

  const getRate = (code: string): number => {
    if (code === "TOMAN") return 1;
    const currency = currencies.find((c) => c.code === code);
    if (!currency) return 1;
    return parseFloat(currency.sell.replace(/,/g, "")) / 10;
  };

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const currencyOptions = useMemo(() => {
    const codes = currencies.map((c) => c.code);
    return ["TOMAN", ...codes];
  }, [currencies]);

  const conversionResult = useMemo(() => {
    if (!currencies.length) return null;

    const fromRate = getRate(fromCurrency);
    const toRate = getRate(toCurrency);

    const grossToman = fromAmount * fromRate;
    const netToman = grossToman * (1 + percentFee / 100) + flatFee;
    const toAmount = netToman / toRate;

    return {
      fromAmount,
      fromCurrency,
      fromRate,
      grossToman,
      flatFee,
      percentFee,
      netToman,
      toAmount,
      toCurrency,
      toRate,
    };
  }, [currencies, fromCurrency, toCurrency, fromAmount, flatFee, percentFee]);

  return (
    <div className="bg-ult-card rounded-lg shadow-md p-6 border border-ult-border">
      <h2 className="text-lg font-bold text-ult-text-primary mb-4">🔄 مبدل ارز</h2>

      {/* Row: From / Swap / To */}
      <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
        <div className="w-full sm:w-2/5">
          <label className="block text-sm font-medium text-ult-text-secondary mb-1">از</label>
          <select
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
            className="w-full px-4 py-2 bg-ult-bg text-ult-text-primary border border-ult-border rounded-lg focus:ring-2 focus:ring-ult-brand focus:outline-none"
          >
            {currencyOptions.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-center pt-5 sm:pt-0">
          <button
            onClick={handleSwap}
            className="p-2 bg-ult-primary-bg hover:bg-ult-brand/20 rounded-full transition text-xl font-bold text-ult-brand w-10 h-10 flex items-center justify-center border border-ult-border"
            title="جابجایی"
          >
            ⇅
          </button>
        </div>

        <div className="w-full sm:w-2/5">
          <label className="block text-sm font-medium text-ult-text-secondary mb-1">به</label>
          <select
            value={toCurrency}
            onChange={(e) => setToCurrency(e.target.value)}
            className="w-full px-4 py-2 bg-ult-bg text-ult-text-primary border border-ult-border rounded-lg focus:ring-2 focus:ring-ult-brand focus:outline-none"
          >
            {currencyOptions.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Amount Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-ult-text-secondary mb-1">
          مبلغ ({fromCurrency})
        </label>
        <input
          type="number"
          value={fromAmount}
          onChange={(e) => setFromAmount(Number(e.target.value) || 0)}
          className="w-full px-4 py-2 bg-ult-bg text-ult-text-primary border border-ult-border rounded-lg focus:ring-2 focus:ring-ult-brand focus:outline-none"
          min="0"
          step="100"
        />
      </div>

      {/* Fees Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-ult-text-secondary mb-1">
            کارمزد ثابت (تومان)
          </label>
          <input
            type="number"
            value={flatFee}
            onChange={(e) => setFlatFee(Number(e.target.value) || 0)}
            className="w-full px-4 py-2 bg-ult-bg text-ult-text-primary border border-ult-border rounded-lg focus:ring-2 focus:ring-ult-brand focus:outline-none"
            min="0"
            step="10000"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ult-text-secondary mb-1">
            ٪ افزایش (مالیات/کارمزد): <span className="font-bold text-ult-brand">{percentFee}%</span>
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="100"
              value={percentFee}
              onChange={(e) => setPercentFee(Number(e.target.value))}
              className="w-full h-2 bg-ult-border rounded-lg appearance-none cursor-pointer accent-ult-brand"
            />
            <span className="text-sm text-ult-text-muted w-12 text-left">{percentFee}%</span>
          </div>
        </div>
      </div>

      {/* Result */}
      {conversionResult && (
        <div className="mt-4 p-4 bg-ult-primary-bg border border-ult-brand/30 rounded-lg">
          <div className="flex flex-col gap-1">
            <div className="text-sm text-ult-text-secondary">
              {conversionResult.fromAmount.toLocaleString("en-US")} {conversionResult.fromCurrency} →{" "}
              <span className="font-semibold text-ult-text-primary">
                {conversionResult.grossToman.toLocaleString("en-US")} تومان (ناخالص)
              </span>
              {conversionResult.flatFee > 0 && (
                <span className="text-ult-warning">
                  {" "}
                  + {conversionResult.flatFee.toLocaleString("en-US")} تومان کارمزد
                </span>
              )}
              {conversionResult.percentFee > 0 && (
                <span className="text-ult-warning"> + {conversionResult.percentFee}%</span>
              )}
              {" = "}
              <span className="font-semibold text-ult-text-primary">
                {conversionResult.netToman.toLocaleString("en-US")} تومان (خالص)
              </span>
            </div>
            <div className="text-xl font-bold text-ult-brand">
              {conversionResult.toAmount.toFixed(2)} {conversionResult.toCurrency}
            </div>
            <div className="text-xs text-ult-text-muted">
              نرخ: ۱ {conversionResult.fromCurrency} = {conversionResult.fromRate.toFixed(2)} تومان
              {" | "}
              ۱ {conversionResult.toCurrency} = {conversionResult.toRate.toFixed(2)} تومان
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CurrencyConverter;