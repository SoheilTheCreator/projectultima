'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload, X, Link as LinkIcon, Package, Search } from 'lucide-react';
import { apiUrl } from '@/lib/config';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  componentKey?: string;
}

interface Product {
  XID: number;
  name: string;
  image_path: string | null;
  sku: string;
}

export default function ImageUpload({
  value,
  onChange,
  placeholder = '/images/example.jpg',
  componentKey = 'image',
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUrlMode, setIsUrlMode] = useState(!!value && value.startsWith('http'));
  const [preview, setPreview] = useState(value || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ===== Product Picker State =====
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  // ===== Fetch Products =====
  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const payload = {
        tableName: 'products',
        idColumn: 'XID',
        page: 1,
        limit: 100,
        include_deleted: 0,
      };
      const res = await fetch(apiUrl('/CRUD/read.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.status === 'success') {
        setProducts(json.data);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    if (showProductPicker && products.length === 0) {
      fetchProducts();
    }
  }, [showProductPicker]);

  // ===== File Upload =====
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setError('فرمت تصویر پشتیبانی نمی‌شود. فقط JPG, PNG, GIF, WEBP, SVG');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('حجم تصویر نباید بیشتر از ۵ مگابایت باشد.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subdir', 'components');

      const res = await fetch(apiUrl('/UPLOAD.php'), {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      if (data.url) {
        setPreview(data.url);
        onChange(data.url);
        setIsUrlMode(false);
      }
    } catch (err) {
      setError('خطا در آپلود تصویر');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setPreview(url);
    onChange(url);
    setIsUrlMode(true);
  };

  const clearImage = () => {
    setPreview('');
    onChange('');
    setIsUrlMode(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ===== Product Selection =====
  const handleProductSelect = (product: Product) => {
    if (product.image_path) {
      setPreview(product.image_path);
      onChange(product.image_path);
      setIsUrlMode(false);
      setShowProductPicker(false);
      setProductSearch('');
    } else {
      setError('این محصول تصویر ندارد.');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="space-y-3">
      {/* Preview */}
      {preview && (
        <div className="relative inline-block">
          <img
            src={preview}
            alt="Preview"
            className="w-32 h-32 object-cover rounded-2xl border border-white/10"
            onError={() => setPreview('')}
          />
          <button
            type="button"
            onClick={clearImage}
            className="absolute -top-2 -right-2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600 transition"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setIsUrlMode(false);
            fileInputRef.current?.click();
          }}
          disabled={isUploading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
          style={{
            backgroundColor: 'var(--ult-primary)',
            color: '#ffffff',
          }}
        >
          {isUploading ? 'در حال آپلود...' : <Upload className="h-4 w-4" />}
          آپلود تصویر
        </button>

        <button
          type="button"
          onClick={() => setIsUrlMode(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition hover:bg-white/5"
          style={{
            color: 'var(--ult-text-secondary)',
            border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
          }}
        >
          <LinkIcon className="h-4 w-4" />
          آدرس URL
        </button>

        <button
          type="button"
          onClick={() => setShowProductPicker(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition hover:bg-white/5"
          style={{
            color: 'var(--ult-text-secondary)',
            border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
          }}
        >
          <Package className="h-4 w-4" />
          انتخاب از محصولات
        </button>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* URL Input */}
      {isUrlMode && (
        <input
          type="text"
          value={value}
          onChange={handleUrlChange}
          placeholder={placeholder}
          className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--ult-text-primary)',
          }}
        />
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      {/* ===== Product Picker Modal ===== */}
      {showProductPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            className="w-full max-w-2xl max-h-[80vh] rounded-3xl p-6 overflow-y-auto"
            style={{
              backgroundColor: 'var(--ult-card-bg, #1f0f0f)',
              border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
              boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold" style={{ color: 'var(--ult-text-primary)' }}>
                انتخاب تصویر محصول
              </h3>
              <button
                onClick={() => {
                  setShowProductPicker(false);
                  setProductSearch('');
                }}
                className="p-2 rounded-full hover:bg-white/10"
                style={{ color: 'var(--ult-text-muted)' }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'var(--ult-text-muted)' }} />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="جستجوی محصول..."
                className="w-full rounded-2xl px-4 py-3 pr-10 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--ult-text-primary)',
                }}
              />
            </div>

            {loadingProducts ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-8" style={{ color: 'var(--ult-text-muted)' }}>
                <p>محصولی یافت نشد.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredProducts.map((product) => (
                  <button
                    key={product.XID}
                    onClick={() => handleProductSelect(product)}
                    className="p-3 rounded-2xl border text-right transition hover:bg-white/5"
                    style={{
                      borderColor: product.image_path ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
                      opacity: product.image_path ? 1 : 0.4,
                      cursor: product.image_path ? 'pointer' : 'not-allowed',
                    }}
                    disabled={!product.image_path}
                  >
                    {product.image_path ? (
                      <img
                        src={product.image_path}
                        alt={product.name}
                        className="w-full h-20 object-cover rounded-lg mb-2"
                        onError={(e) => { (e.target as HTMLImageElement).src = ''; }}
                      />
                    ) : (
                      <div className="w-full h-20 bg-white/5 rounded-lg mb-2 flex items-center justify-center text-xs" style={{ color: 'var(--ult-text-muted)' }}>
                        بدون تصویر
                      </div>
                    )}
                    <div className="text-xs font-medium truncate" style={{ color: 'var(--ult-text-primary)' }}>
                      {product.name}
                    </div>
                    <div className="text-[10px]" style={{ color: 'var(--ult-text-muted)' }}>
                      {product.sku}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}