'use client';

import { ComponentSetting } from '@/app/data/cmsTypes';
import {
  GripVertical,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  LayoutGrid,
  ShoppingBag,
  Image,
  Quote,
  Layout,
} from 'lucide-react';

interface ComponentCardProps {
  component: ComponentSetting;
  onEdit: () => void;
  onToggleActive: (isActive: boolean) => void;
  onDelete: () => void;
}

const typeIcons = {
  hero: <LayoutGrid className="h-4 w-4" />,
  grid: <ShoppingBag className="h-4 w-4" />,
  testimonial: <Quote className="h-4 w-4" />,
  banner: <Image className="h-4 w-4" />,
  brand: <Layout className="h-4 w-4" />,
};

const typeLabels = {
  hero: 'اسلایدر',
  grid: 'شبکه محصولات',
  testimonial: 'نظرات',
  banner: 'بنر',
  brand: 'برندها',
};

export default function ComponentCard({
  component,
  onEdit,
  onToggleActive,
  onDelete,
}: ComponentCardProps) {
  const title = component.settings?.title || component.component_key;
  const type = component.component_type as keyof typeof typeIcons;

  return (
    <div
      className="rounded-3xl p-4 transition-all hover:scale-[1.01]"
      style={{
        backgroundColor: 'rgba(255,255,255,0.06)',
        border: `1px solid ${
          component.is_active ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)'
        }`,
        opacity: component.is_active ? 1 : 0.6,
      }}
    >
      <div className="flex items-center gap-4">
        {/* Drag Handle */}
        <div className="cursor-grab p-2" style={{ color: 'var(--ult-text-muted)' }}>
          <GripVertical className="h-5 w-5" />
        </div>

        {/* Icon */}
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            color: 'var(--ult-text-secondary)',
          }}
        >
          {typeIcons[type] || <LayoutGrid className="h-4 w-4" />}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3
              className="text-sm font-medium truncate"
              style={{ color: 'var(--ult-text-primary)' }}
            >
              {title}
            </h3>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                color: 'var(--ult-text-muted)',
              }}
            >
              {typeLabels[type] || component.component_type}
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full ${
                component.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
              }`}
            >
              {component.is_active ? 'فعال' : 'غیرفعال'}
            </span>
          </div>
          <p
            className="text-xs truncate"
            style={{ color: 'var(--ult-text-muted)' }}
          >
            کلید: {component.component_key} • ترتیب: {component.display_order}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onToggleActive(!component.is_active)}
            className="rounded-full p-2 transition hover:bg-white/5"
            style={{ color: 'var(--ult-text-muted)' }}
            title={component.is_active ? 'غیرفعال کردن' : 'فعال کردن'}
          >
            {component.is_active ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={onEdit}
            className="rounded-full p-2 transition hover:bg-white/5"
            style={{ color: 'var(--ult-text-muted)' }}
            title="ویرایش"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="rounded-full p-2 transition hover:bg-red-500/10"
            style={{ color: 'var(--ult-text-muted)' }}
            title="حذف"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}