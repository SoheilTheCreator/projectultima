'use client';

import { useState, useEffect, useMemo } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { ComponentSetting } from '@/app/data/cmsTypes';
import { getBlueprint, blueprintRegistry } from '@/lib/componentBlueprints';
import { getComponent } from '@/lib/componentRegistry';
import FormRenderer from './FormRenderer';

interface ComponentEditorProps {
  component: ComponentSetting | null; // null = new component
  onSave: (data: any) => void;
  onClose: () => void;
}

export default function ComponentEditor({ component, onSave, onClose }: ComponentEditorProps) {
  const isNew = !component;
  const [selectedType, setSelectedType] = useState<string>(component?.component_type || 'hero');
  const blueprint = getBlueprint(selectedType);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  // Initialize form data
  useEffect(() => {
    if (component) {
      setFormData(component.settings || {});
      setSelectedType(component.component_type);
    } else {
      // New component: use default props from blueprint
      const defaultProps = blueprint?.defaultProps || {};
      setFormData(defaultProps);
    }
  }, [component, blueprint]);

  // When type changes (for new component), reset form to that blueprint's defaults
  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    const bp = getBlueprint(type);
    if (bp) {
      setFormData(bp.defaultProps || {});
    }
    setErrors({});
  };

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!blueprint) return true;
    blueprint.fields.forEach((field) => {
      if (field.required && !formData[field.key]) {
        newErrors[field.key] = 'این فیلد الزامی است';
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...(component ? { XID: component.XID } : {}),
        component_key: component?.component_key || `new-${selectedType}-${Date.now()}`,
        component_type: selectedType,
        settings: formData,
        is_active: component?.is_active ?? true,
      };
      await onSave(payload);
      setLoading(false);
    } catch (error) {
      console.error('Error saving component:', error);
      setLoading(false);
    }
  };

  // Get the preview component
  const PreviewComponent = useMemo(() => {
    if (!selectedType) return null;
    return getComponent(selectedType);
  }, [selectedType]);

  // Component types for dropdown
  const componentTypes = Object.keys(blueprintRegistry).map((key) => ({
    value: key,
    label: blueprintRegistry[key].label,
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-6xl max-h-[90vh] rounded-3xl p-5 overflow-y-auto mt-10"
        style={{
          backgroundColor: 'var(--ult-card-bg, #1f0f0f)',
          border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
          boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
        }}
      >
        {/* ===== HEADER ===== */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold" style={{ color: 'var(--ult-text-primary)' }}>
              {isNew ? 'افزودن کامپوننت جدید' : `ویرایش: ${component?.component_key}`}
            </h3>
            <p className="text-xs" style={{ color: 'var(--ult-text-muted)' }}>
              نوع: {blueprint?.label || component?.component_type}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="rounded-full p-2 transition hover:bg-white/10"
              style={{ color: 'var(--ult-text-muted)' }}
              title={showPreview ? 'مخفی کردن پیش‌نمایش' : 'نمایش پیش‌نمایش'}
            >
              {showPreview ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
            </button>
            <button
              onClick={onClose}
              className="rounded-full p-2 transition hover:bg-white/10"
              style={{ color: 'var(--ult-text-muted)' }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* ===== TYPE SELECTOR (only for new) ===== */}
        {isNew && (
          <div className="mb-4">
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
              نوع کامپوننت
            </label>
            <select
              value={selectedType}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 appearance-none"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--ult-text-primary)',
              }}
            >
              {componentTypes.map((type) => (
                <option key={type.value} value={type.value} style={{ color: '#1e293b' }}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* ===== FORM + PREVIEW (2‑col layout) ===== */}
        <div className={`grid ${showPreview ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'} gap-6`}>
          {/* LEFT: FORM */}
          <div className={showPreview ? 'lg:pr-4' : ''}>
            <FormRenderer
              fields={blueprint?.fields || []}
              values={formData}
              onChange={handleChange}
              errors={errors}
            />
          </div>

          {/* RIGHT: PREVIEW */}
          {showPreview && (
            <div
              className="lg:sticky lg:top-4 h-fit max-h-[70vh] overflow-auto rounded-2xl p-4"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <h4 className="text-xs font-medium mb-3" style={{ color: 'var(--ult-text-muted)' }}>
                پیش‌نمایش
              </h4>
              {PreviewComponent ? (
                <div className="scale-75 origin-top-left">
                  <PreviewComponent {...formData as any} />
                </div>
              ) : (
                <div className="text-center py-10" style={{ color: 'var(--ult-text-muted)' }}>
                  <p className="text-sm">نوع کامپوننت را انتخاب کنید</p>
                </div>
              )}
              <div className="mt-4 text-[10px]" style={{ color: 'var(--ult-text-muted)' }}>
                * تغییرات به‌صورت لحظه‌ای اعمال می‌شوند
              </div>
            </div>
          )}
        </div>

        {/* ===== BUTTONS ===== */}
        <div className="flex gap-3 mt-5">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-full px-6 py-2.5 text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--ult-primary)',
              color: '#ffffff',
            }}
          >
            {loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
          </button>
          <button
            onClick={onClose}
            className="rounded-full px-6 py-2.5 text-sm font-medium transition hover:bg-white/5"
            style={{
              color: 'var(--ult-text-secondary)',
              border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
            }}
          >
            لغو
          </button>
        </div>
      </div>
    </div>
  );
}