'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';

interface ProductCardProps {
  product: any;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (id: number) => void;
  className?: string;
}

export function ProductCard({
  product,
  selectable = false,
  selected = false,
  onSelect,
  className = '',
}: ProductCardProps) {
  const imageUrl = product.image_path || '/placeholder.png';
  const price = product.discount_price ?? product.sale_price;
  const hasDiscount = product.discount_price !== null && product.discount_price < product.sale_price;
  const isOutOfStock = product.physical_stock <= 0;

  const handleClick = (e: React.MouseEvent) => {
    if (selectable && onSelect) {
      e.preventDefault();
      onSelect(product.XID);
    }
  };

  const cardContent = (
    <div
      className={`bg-ult-card rounded-2xl border border-ult-border overflow-hidden hover:border-ult-brand transition-all hover:shadow-lg relative group ${
        selectable ? 'cursor-pointer' : ''
      } ${isOutOfStock ? 'opacity-75' : ''} ${className}`}
      onClick={handleClick}
    >
      {/* Selection checkbox (only in CMS mode) */}
      {selectable && (
        <div className="absolute top-2 left-2 z-10">
          <div
            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition ${
              selected
                ? 'bg-ult-brand border-ult-brand'
                : 'bg-transparent border-ult-text-muted'
            }`}
          >
            {selected && <Check className="w-3.5 h-3.5 text-white" />}
          </div>
        </div>
      )}

      {/* Image */}
      <div className="aspect-square bg-ult-bg/50 relative overflow-hidden">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.png'; }}
        />
        {/* Badges */}
        {hasDiscount && (
          <span className="absolute top-2 right-2 bg-ult-error text-white text-xs px-2 py-1 rounded-full">
            تخفیف
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/70 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">
            ناموجود
          </span>
        )}
      </div>

      {/* Details */}
      <div className="p-4 space-y-2">
        <h3 className="text-sm font-medium text-ult-text-primary line-clamp-2 leading-tight">
          {product.name}
        </h3>
        <p className="text-xs text-ult-text-muted line-clamp-1">{product.category_main}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-ult-brand">
            {price.toLocaleString()} تومان
          </span>
          {hasDiscount && (
            <span className="text-xs text-ult-text-muted line-through">
              {product.sale_price.toLocaleString()}
            </span>
          )}
        </div>
        <div className="text-xs text-ult-text-muted">
          موجودی: {product.physical_stock} {product.unit || 'عدد'}
        </div>
      </div>
    </div>
  );

  // If not selectable, wrap with Link (shop frontend)
  if (!selectable) {
    return <Link href={`/shop/${product.XID}`}>{cardContent}</Link>;
  }

  return cardContent;
}