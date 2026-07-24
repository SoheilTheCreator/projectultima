// app/shop/layout.tsx
'use client';

import { ReactNode } from 'react';

export default function ShopLayout({ children }: { children: ReactNode }) {
  // No global header/footer – root layout already handles them.
  // Only shop-specific elements (like category nav, filters) can go here.
  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1">{children}</main>
    </div>
  );
}