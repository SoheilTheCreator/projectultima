'use client';

import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Edit, Trash2, Eye, EyeOff, GripVertical } from 'lucide-react';
import { apiUrl } from '@/lib/config';
import { Banner } from '../types';

interface BannerListProps {
  banners: Banner[];
  onRefresh: () => void;
  onEdit: (banner: Banner) => void;
  onDelete: (id: number) => void;
  onToggleActive: (id: number, isActive: boolean) => void;
  onReorder: (items: { id: number; display_order: number }[]) => void;
}

export function BannerList({
  banners,
  onRefresh,
  onEdit,
  onDelete,
  onToggleActive,
  onReorder,
}: BannerListProps) {
  const [items, setItems] = useState(banners);

  useEffect(() => {
    setItems(banners);
  }, [banners]);

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const sourceIndex = result.source.index;
    const destIndex = result.destination.index;
    if (sourceIndex === destIndex) return;

    const newOrder = Array.from(items);
    const [removed] = newOrder.splice(sourceIndex, 1);
    newOrder.splice(destIndex, 0, removed);
    setItems(newOrder);

    const reorderPayload = newOrder.map((item, idx) => ({
      id: item.XID,
      display_order: idx,
    }));
    onReorder(reorderPayload);
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-8" style={{ color: 'var(--ult-text-muted)' }}>
        <p>هیچ بنری ساخته نشده است.</p>
        <p className="text-sm mt-2">برای ایجاد بنر، دکمه "افزودن بنر جدید" را بزنید.</p>
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="banners">
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="space-y-3"
          >
            {items.map((banner, index) => (
              <Draggable
                key={banner.XID}
                draggableId={String(banner.XID)}
                index={index}
              >
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={`rounded-2xl p-4 border flex items-center justify-between transition ${
                      snapshot.isDragging
                        ? 'opacity-70 bg-white/10'
                        : 'bg-white/5 hover:bg-white/10'
                    }`}
                    style={{
                      borderColor: banner.is_active
                        ? 'rgba(255,255,255,0.08)'
                        : 'rgba(255,255,255,0.04)',
                      opacity: banner.is_active ? 1 : 0.6,
                    }}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {/* Drag handle */}
                      <div {...provided.dragHandleProps} className="cursor-grab p-1">
                        <GripVertical className="h-4 w-4" style={{ color: 'var(--ult-text-muted)' }} />
                      </div>
                      {/* Image preview */}
                      {banner.image_url && (
                        <div className="w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden border border-white/10">
                          <img
                            src={banner.image_url}
                            alt={banner.image_alt || 'Banner'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium truncate" style={{ color: 'var(--ult-text-primary)' }}>
                          {banner.title || 'بدون عنوان'}
                        </h4>
                        {banner.subtitle && (
                          <p className="text-xs truncate" style={{ color: 'var(--ult-text-muted)' }}>
                            {banner.subtitle}
                          </p>
                        )}
                        <div className="flex gap-3 mt-1 text-xs" style={{ color: 'var(--ult-text-muted)' }}>
                          <span>ترتیب: {banner.display_order}</span>
                          <span>•</span>
                          <span className={banner.is_active ? 'text-green-400' : 'text-red-400'}>
                            {banner.is_active ? 'فعال' : 'غیرفعال'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => onToggleActive(banner.XID, !banner.is_active)}
                        className="p-2 rounded-full transition hover:bg-white/10"
                        style={{ color: 'var(--ult-text-muted)' }}
                        title="تغییر وضعیت"
                      >
                        {banner.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => onEdit(banner)}
                        className="p-2 rounded-full transition hover:bg-white/10"
                        style={{ color: 'var(--ult-text-muted)' }}
                        title="ویرایش"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(banner.XID)}
                        className="p-2 rounded-full transition hover:bg-red-500/10"
                        style={{ color: 'var(--ult-text-muted)' }}
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}