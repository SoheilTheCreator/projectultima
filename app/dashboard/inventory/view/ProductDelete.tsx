'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

interface ProductDeleteProps {
  product: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductDelete({ product, onClose, onSuccess }: ProductDeleteProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleDelete = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const res = await axios.post('https://isoyek.com/ULT/API/products/delete_products.php', {
        xid: product.XID,
      });

      if (res.data.status === 'success') {
        setMessage({ type: 'success', text: 'محصول با موفقیت حذف شد.' });
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1000);
      } else {
        setMessage({ type: 'error', text: res.data.message || 'خطا در حذف محصول.' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-ult-card rounded-2xl border border-ult-border shadow-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-ult-error">حذف محصول</h3>
          <button onClick={onClose} className="text-ult-text-muted hover:text-ult-text-primary">
            <X className="h-6 w-6" />
          </button>
        </div>

        {message && (
          <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
            {message.text}
          </div>
        )}

        <p className="text-ult-text-secondary text-sm">
          آیا از حذف محصول <span className="font-bold">{product.name}</span> (SKU: {product.sku}) مطمئن هستید؟ این عملیات غیرقابل بازگشت است.
        </p>

        <div className="flex gap-3 mt-6 pt-4 border-t border-ult-border">
          <button
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 py-2 bg-ult-error text-white font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? 'در حال حذف...' : 'حذف'}
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-ult-border text-ult-text-secondary rounded-lg hover:bg-ult-border/60 transition"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
}