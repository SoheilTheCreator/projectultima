'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import ProductView from './ProductView';
import { Trash2, Package } from 'lucide-react';

export default function ProductViewPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Include deleted flag for products
      const [prodRes, priceRes] = await axios.all([
        axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'products',
          limit: 'all',
          include_deleted: showDeleted ? 1 : 0,
        }),
        axios.post(apiUrl('/CRUD/read.php'), {
          tableName: 'price_list',
          limit: 'all',
        }),
      ]);

      const products = Array.isArray(prodRes.data?.data) ? prodRes.data.data : [];
      const priceList = Array.isArray(priceRes.data?.data) ? priceRes.data.data : [];

      console.log(`📦 Products: ${products.length}, Prices: ${priceList.length}`);

      // Group prices by product_id
      const pricesByProduct = priceList.reduce((acc: any, price: any) => {
        const key = String(price.product_id);
        if (!acc[key]) acc[key] = [];
        acc[key].push({
          tier_name: price.tier_name || 'تیپ',
          price: Number(price.price) || 0,
        });
        return acc;
      }, {});

      // Merge products with price tiers
      const merged = products.map((product: any) => {
        const productId = String(product.XID);
        const tiers = pricesByProduct[productId] || [];

        const sale_price = product.sale_price !== undefined && product.sale_price !== null
          ? Number(product.sale_price)
          : (tiers.length > 0 ? tiers[0].price : 0);

        return {
          ...product,
          price_tiers: tiers,
          sale_price: sale_price,
        };
      });

      setData(merged);
    } catch (err: any) {
      console.error('❌ Data Fetch Error:', err);
      setError('خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [showDeleted]);

  const toggleTrash = () => {
    setShowDeleted(!showDeleted);
  };

  if (loading) return <div className="p-8 text-center text-ult-brand font-black">در حال برقراری ارتباط با هسته داده...</div>;
  if (error) return <div className="p-8 text-center text-ult-error font-black">{error}</div>;

  return (
    <ProductView
      products={data}
      showDeleted={showDeleted}
      onToggleTrash={toggleTrash}
      onRefresh={fetchData}
    />
  );
}