'use client';

import { useState, useEffect } from 'react';

export interface CartItem {
  id: number; // unique ID per cart entry (could be product XID, but we generate a random one for each addition? We'll use product XID as the key, but if the same product is added, we'll increment quantity)
  product_xid: number;
  product_name: string;
  unit_price: number;
  quantity: number;
  total: number;
  image_url: string | null;
  unit: string;
  in_stock: boolean;
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('shop_cart');
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch (e) {
        console.error('Error parsing cart', e);
      }
    }
  }, []);

  // Save to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem('shop_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product: any, quantity: number, priceTier: any = null) => {
    const unitPrice = priceTier ? priceTier.price : (product.discount_price || product.sale_price);
    setItems((prev) => {
      const existing = prev.find((item) => item.product_xid === product.XID);
      if (existing) {
        // Update quantity and total
        return prev.map((item) =>
          item.product_xid === product.XID
            ? {
                ...item,
                quantity: item.quantity + quantity,
                total: (item.quantity + quantity) * unitPrice,
                unit_price: unitPrice, // might change if price tier changed, but we assume the same tier
              }
            : item
        );
      } else {
        const newItem: CartItem = {
          id: Date.now(), // temporary unique ID
          product_xid: product.XID,
          product_name: product.name,
          unit_price: unitPrice,
          quantity: quantity,
          total: quantity * unitPrice,
          image_url: product.image_path || null,
          unit: product.unit || 'عدد',
          in_stock: product.physical_stock > 0,
        };
        return [...prev, newItem];
      }
    });
  };

  const removeItem = (productXid: number) => {
    setItems((prev) => prev.filter((item) => item.product_xid !== productXid));
  };

  const updateQuantity = (productXid: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(productXid);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product_xid === productXid
          ? { ...item, quantity: newQuantity, total: newQuantity * item.unit_price }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const getTotalItems = () => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getSubtotal = () => {
    return items.reduce((sum, item) => sum + item.total, 0);
  };

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getTotalItems,
    getSubtotal,
  };
}