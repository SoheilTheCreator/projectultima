'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ChevronLeft } from 'lucide-react';

interface CartItem {
  id: number;
  product_name: string;
  product_xid: number;
  quantity: number;
  unit_price: number;
  total: number;
  image_url?: string;
}

interface CartPopupProps {
  isOpen: boolean;
  onClose: () => void;
  items?: CartItem[];
  onUpdateQuantity?: (itemId: number, change: number) => void;
  onRemoveItem?: (itemId: number) => void;
  onCheckout?: () => void;
}

export default function CartPopup({
  isOpen,
  onClose,
  items = [],
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartPopupProps) {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  if (!isOpen && !isClosing) return null;

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen && !isClosing ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />

      {/* Cart Panel */}
      <div
        className={`absolute left-0 top-0 w-full max-w-md h-full bg-ult-card border-l border-ult-border shadow-2xl transition-transform duration-200 ${
          isOpen && !isClosing ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-ult-border/50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-ult-brand" />
            <h2 className="text-lg font-bold text-ult-text-primary">سبد خرید</h2>
            {itemCount > 0 && (
              <span className="text-xs bg-ult-brand/20 text-ult-brand px-2 py-0.5 rounded-full">
                {itemCount} کالا
              </span>
            )}
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg hover:bg-ult-bg/50 transition text-ult-text-muted hover:text-ult-text-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 h-[calc(100%-180px)]">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-ult-text-muted">
              <ShoppingBag className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-sm">سبد خرید شما خالی است</p>
              <button
                onClick={handleClose}
                className="mt-4 text-sm text-ult-brand hover:underline flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                ادامه خرید
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 rounded-xl border border-ult-border/50 hover:border-ult-border transition"
              >
                {/* Image placeholder */}
                <div className="w-20 h-20 rounded-lg bg-ult-bg/50 flex-shrink-0 overflow-hidden">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-ult-text-muted text-xs">
                      بدون تصویر
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <Link
                      href={`/shop/${item.product_xid}`}
                      className="text-sm font-medium text-ult-text-primary hover:text-ult-brand truncate"
                      onClick={handleClose}
                    >
                      {item.product_name}
                    </Link>
                    <button
                      onClick={() => onRemoveItem?.(item.id)}
                      className="p-1 text-ult-text-muted hover:text-ult-error transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-sm font-bold text-ult-brand mt-1">
                    {item.unit_price.toLocaleString()} تومان
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => onUpdateQuantity?.(item.id, -1)}
                      className="p-1 rounded-lg border border-ult-border hover:border-ult-brand transition"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-mono w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity?.(item.id, 1)}
                      className="p-1 rounded-lg border border-ult-border hover:border-ult-brand transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-ult-border/50 bg-ult-card">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-ult-text-secondary">جمع کل</span>
              <span className="text-lg font-bold text-ult-brand">
                {subtotal.toLocaleString()} تومان
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onCheckout}
                className="flex-1 py-2.5 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition"
              >
                تسویه حساب
              </button>
              <button
                onClick={handleClose}
                className="px-4 py-2.5 bg-ult-border text-ult-text-secondary rounded-lg hover:bg-ult-border/60 transition"
              >
                ادامه
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}