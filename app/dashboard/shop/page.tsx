'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Eye, EyeOff, Edit, Upload } from 'lucide-react';
import { apiUrl } from '@/lib/config';
import ProductTable from './components/ProductTable';
import { BannerList } from './components/BannerList';
import { BannerEditor } from './components/BannerEditor';
import { CarouselBuilder } from './components/CarouselBuilder';
import { Banner } from './types';

// ============================================================
// TYPES
// ============================================================

interface Carousel {
  XID: number;
  title: string;
  subtitle: string | null;
  selection_type: 'category' | 'custom';
  filter_value: any;
  auto_update: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function ShopDashboard() {
  // ===== Products =====
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [showDeleted, setShowDeleted] = useState(false);

  // ===== Carousels =====
  const [carousels, setCarousels] = useState<Carousel[]>([]);
  const [loadingCarousels, setLoadingCarousels] = useState(true);
  const [showCarouselBuilder, setShowCarouselBuilder] = useState(false);
  const [editingCarousel, setEditingCarousel] = useState<Carousel | null>(null);

  // ===== Banners =====
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loadingBanners, setLoadingBanners] = useState(true);
  const [showBannerEditor, setShowBannerEditor] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  // ===== Tabs =====
  const [activeTab, setActiveTab] = useState<'products' | 'carousels' | 'banners'>('products');

  // ============================================================
  // FETCH PRODUCTS
  // ============================================================

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const payload = {
        tableName: 'products',
        idColumn: 'XID',
        page: 1,
        limit: 100,
        include_deleted: showDeleted ? 1 : 0,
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

  // ============================================================
  // FETCH CAROUSELS
  // ============================================================

  const fetchCarousels = async () => {
    setLoadingCarousels(true);
    try {
      const res = await fetch(apiUrl('/shop/carousels.php?clientId=1'));
      const json = await res.json();
      if (json.data) {
        setCarousels(json.data);
      }
    } catch (error) {
      console.error('Failed to fetch carousels:', error);
    } finally {
      setLoadingCarousels(false);
    }
  };

  // ============================================================
  // FETCH BANNERS
  // ============================================================

  const fetchBanners = async () => {
    setLoadingBanners(true);
    try {
      // TODO: Replace with actual endpoint when banners.php is ready
      // For now, use a placeholder endpoint or mock data
      const res = await fetch(apiUrl('/shop/banners.php?clientId=1'));
      const json = await res.json();
      if (json.data) setBanners(json.data);
      
      // Temporary mock data for testing
      //setBanners([]);
    } catch (error) {
      console.error('Failed to fetch banners:', error);
    } finally {
      setLoadingBanners(false);
    }
  };

  // ============================================================
  // EFFECTS
  // ============================================================

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts();
    } else if (activeTab === 'carousels') {
      fetchCarousels();
    } else if (activeTab === 'banners') {
      fetchBanners();
    }
  }, [activeTab, showDeleted]);

  // ============================================================
  // CAROUSEL ACTIONS
  // ============================================================

  const handlePublishCarousel = async (id: number) => {
    try {
      const res = await fetch(apiUrl(`/shop/carousels.php?action=publish&id=${id}&clientId=1`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (json.message) {
        alert(json.message);
        fetchCarousels();
      } else if (json.error) {
        alert(json.error);
      }
    } catch (error) {
      console.error('Failed to publish carousel:', error);
    }
  };

  const handleToggleCarouselActive = async (id: number, isActive: boolean) => {
    try {
      await fetch(apiUrl(`/shop/carousels.php?id=${id}&clientId=1`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: isActive ? 1 : 0 }),
      });
      fetchCarousels();
    } catch (error) {
      console.error('Failed to toggle carousel:', error);
    }
  };

  const handleDeleteCarousel = async (id: number) => {
    if (!confirm('آیا از حذف این کاروسل مطمئن هستید؟')) return;
    try {
      await fetch(apiUrl(`/shop/carousels.php?id=${id}&clientId=1`), {
        method: 'DELETE',
      });
      fetchCarousels();
    } catch (error) {
      console.error('Failed to delete carousel:', error);
    }
  };

  const handleOpenCarouselBuilder = (carousel?: Carousel) => {
    setEditingCarousel(carousel || null);
    setShowCarouselBuilder(true);
  };

  const handleCloseCarouselBuilder = () => {
    setShowCarouselBuilder(false);
    setEditingCarousel(null);
  };

  const handleCarouselSaved = () => {
    handleCloseCarouselBuilder();
    fetchCarousels();
  };

  // ============================================================
  // BANNER ACTIONS
  // ============================================================

  const handleToggleBannerActive = async (id: number, isActive: boolean) => {
    try {
      // TODO: Replace with actual endpoint when banners.php is ready
      // await fetch(apiUrl(`/shop/banners.php?id=${id}&clientId=1`), {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ is_active: isActive ? 1 : 0 }),
      // });
      // fetchBanners();
      console.log('Toggle banner:', id, isActive);
    } catch (error) {
      console.error('Failed to toggle banner:', error);
    }
  };

  const handleDeleteBanner = async (id: number) => {
    if (!confirm('آیا از حذف این بنر مطمئن هستید؟')) return;
    try {
      // TODO: Replace with actual endpoint
      // await fetch(apiUrl(`/shop/banners.php?id=${id}&clientId=1`), { method: 'DELETE' });
      // fetchBanners();
      console.log('Delete banner:', id);
    } catch (error) {
      console.error('Failed to delete banner:', error);
    }
  };

  const handleReorderBanners = async (items: { id: number; display_order: number }[]) => {
    try {
      // TODO: Replace with actual endpoint
      // await fetch(apiUrl('/shop/banners.php?action=reorder&clientId=1'), {
      //   method: 'PATCH',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ items }),
      // });
      // fetchBanners();
      console.log('Reorder banners:', items);
    } catch (error) {
      console.error('Failed to reorder banners:', error);
    }
  };

  const handleOpenBannerEditor = (banner?: Banner) => {
    setEditingBanner(banner || null);
    setShowBannerEditor(true);
  };

  const handleCloseBannerEditor = () => {
    setShowBannerEditor(false);
    setEditingBanner(null);
  };

  const handleBannerSaved = () => {
    handleCloseBannerEditor();
    fetchBanners();
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--ult-text-primary)' }}>
          مدیریت فروشگاه
        </h1>
        <div className="flex gap-2">
          <button
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeTab === 'products'
                ? 'bg-ult-brand text-white'
                : 'bg-white/5 text-ult-text-secondary hover:bg-white/10'
            }`}
            onClick={() => setActiveTab('products')}
          >
            محصولات
          </button>
          <button
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeTab === 'carousels'
                ? 'bg-ult-brand text-white'
                : 'bg-white/5 text-ult-text-secondary hover:bg-white/10'
            }`}
            onClick={() => setActiveTab('carousels')}
          >
            کاروسل‌ها
          </button>
          <button
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeTab === 'banners'
                ? 'bg-ult-brand text-white'
                : 'bg-white/5 text-ult-text-secondary hover:bg-white/10'
            }`}
            onClick={() => setActiveTab('banners')}
          >
            بنرها
          </button>
        </div>
      </div>

      {/* ===== PRODUCTS TAB ===== */}
      {activeTab === 'products' && (
        <ProductTable
          products={products}
          showDeleted={showDeleted}
          onToggleTrash={() => setShowDeleted(!showDeleted)}
          onRefresh={fetchProducts}
        />
      )}

      {/* ===== CAROUSELS TAB ===== */}
      {activeTab === 'carousels' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm" style={{ color: 'var(--ult-text-muted)' }}>
              {carousels.length} کاروسل
            </p>
            <button
              onClick={() => handleOpenCarouselBuilder()}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition hover:opacity-80"
              style={{
                backgroundColor: 'var(--ult-primary)',
                color: '#ffffff',
              }}
            >
              <Plus className="h-4 w-4" />
              ساخت کاروسل جدید
            </button>
          </div>

          {loadingCarousels ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : carousels.length === 0 ? (
            <div className="text-center py-12" style={{ color: 'var(--ult-text-muted)' }}>
              <p>هیچ کاروسلی ساخته نشده است.</p>
              <p className="text-sm mt-2">برای ایجاد کاروسل، دکمه "ساخت کاروسل جدید" را بزنید.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {carousels.map((carousel) => (
                <div
                  key={carousel.XID}
                  className="rounded-2xl p-4 border flex items-center justify-between"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    borderColor: 'rgba(255,255,255,0.08)',
                  }}
                >
                  <div>
                    <h3 className="font-medium" style={{ color: 'var(--ult-text-primary)' }}>
                      {carousel.title}
                    </h3>
                    {carousel.subtitle && (
                      <p className="text-sm" style={{ color: 'var(--ult-text-muted)' }}>
                        {carousel.subtitle}
                      </p>
                    )}
                    <div className="flex gap-3 mt-1 text-xs" style={{ color: 'var(--ult-text-muted)' }}>
                      <span>نوع: {carousel.selection_type === 'category' ? 'دسته‌بندی' : 'انتخاب دستی'}</span>
                      <span>•</span>
                      <span>{carousel.auto_update ? 'خودکار' : 'دستی'}</span>
                      <span>•</span>
                      <span className={carousel.is_active ? 'text-green-400' : 'text-red-400'}>
                        {carousel.is_active ? 'فعال' : 'غیرفعال'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleCarouselActive(carousel.XID, !carousel.is_active)}
                      className="p-2 rounded-full transition hover:bg-white/10"
                      style={{ color: 'var(--ult-text-muted)' }}
                    >
                      {carousel.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => handlePublishCarousel(carousel.XID)}
                      className="p-2 rounded-full transition hover:bg-white/10"
                      style={{ color: 'var(--ult-text-muted)' }}
                    >
                      <Upload className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleOpenCarouselBuilder(carousel)}
                      className="p-2 rounded-full transition hover:bg-white/10"
                      style={{ color: 'var(--ult-text-muted)' }}
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCarousel(carousel.XID)}
                      className="p-2 rounded-full transition hover:bg-red-500/10"
                      style={{ color: 'var(--ult-text-muted)' }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== BANNERS TAB ===== */}
      {activeTab === 'banners' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm" style={{ color: 'var(--ult-text-muted)' }}>
              {banners.length} بنر
            </p>
            <button
              onClick={() => handleOpenBannerEditor()}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition hover:opacity-80"
              style={{
                backgroundColor: 'var(--ult-primary)',
                color: '#ffffff',
              }}
            >
              <Plus className="h-4 w-4" />
              افزودن بنر جدید
            </button>
          </div>

          {loadingBanners ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <BannerList
              banners={banners}
              onRefresh={fetchBanners}
              onEdit={handleOpenBannerEditor}
              onDelete={handleDeleteBanner}
              onToggleActive={handleToggleBannerActive}
              onReorder={handleReorderBanners}
            />
          )}
        </div>
      )}

      {/* ===== CAROUSEL BUILDER MODAL ===== */}
      {showCarouselBuilder && (
        <CarouselBuilder
          onClose={handleCloseCarouselBuilder}
          onSave={handleCarouselSaved}
          editingCarousel={editingCarousel}
          clientId={1}
        />
      )}

      {/* ===== BANNER EDITOR MODAL ===== */}
      {showBannerEditor && (
        <BannerEditor
          onClose={handleCloseBannerEditor}
          onSave={handleBannerSaved}
          editingBanner={editingBanner}
          clientId={1}
        />
      )}
    </div>
  );
}