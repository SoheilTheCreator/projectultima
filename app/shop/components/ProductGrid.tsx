'use client';

import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: any[];
  selectable?: boolean;
  selectedIds?: number[];
  onSelect?: (id: number) => void;
  columns?: 2 | 3 | 4 | 5;
  className?: string;
  cardClassName?: string;
  emptyMessage?: string;
}

export function ProductGrid({
  products,
  selectable = false,
  selectedIds = [],
  onSelect,
  columns = 4,
  className = '',
  cardClassName = '',
  emptyMessage = 'محصولی یافت نشد.',
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-ult-text-muted">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  const colClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
  };

  return (
    <div className={`grid gap-4 ${colClasses[columns]} ${className}`}>
      {products.map((product) => (
        <ProductCard
          key={product.XID}
          product={product}
          selectable={selectable}
          selected={selectedIds.includes(product.XID)}
          onSelect={onSelect}
          className={cardClassName}
        />
      ))}
    </div>
  );
}