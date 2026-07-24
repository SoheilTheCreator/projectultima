'use client';

import { FieldBlueprint } from '@/lib/componentBlueprints';
import ImageUpload from './ImageUpload';

interface FormRendererProps {
  fields: FieldBlueprint[];
  values: Record<string, any>;
  onChange: (key: string, value: any) => void;
  errors?: Record<string, string>;
}

export default function FormRenderer({ fields, values, onChange, errors = {} }: FormRendererProps) {
  const renderField = (field: FieldBlueprint) => {
    const value = values[field.key] ?? field.defaultValue ?? '';
    const error = errors[field.key];

    switch (field.type) {
      case 'text':
      case 'url':
        return (
          <input
            type={field.type === 'url' ? 'url' : 'text'}
            value={value}
            onChange={(e) => onChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
              color: 'var(--ult-text-primary)',
            }}
          />
        );

      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => onChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 resize-y min-h-[80px]"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
              color: 'var(--ult-text-primary)',
            }}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => onChange(field.key, parseFloat(e.target.value) || 0)}
            min={field.min}
            max={field.max}
            step={field.step}
            className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
              color: 'var(--ult-text-primary)',
            }}
          />
        );

      case 'color':
        return (
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={value || '#000000'}
              onChange={(e) => onChange(field.key, e.target.value)}
              className="w-12 h-12 rounded-xl cursor-pointer border-0 p-0"
            />
            <input
              type="text"
              value={value || '#000000'}
              onChange={(e) => onChange(field.key, e.target.value)}
              className="flex-1 rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>
        );

      case 'boolean':
        return (
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={!!value}
              onChange={(e) => onChange(field.key, e.target.checked)}
              className="w-5 h-5 rounded-xl accent-primary"
              style={{ accentColor: 'var(--ult-primary)' }}
            />
            <span className="text-sm" style={{ color: 'var(--ult-text-secondary)' }}>
              {field.label}
            </span>
          </label>
        );

      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => onChange(field.key, e.target.value)}
            className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 appearance-none"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
              color: 'var(--ult-text-primary)',
            }}
          >
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value} style={{ color: '#1e293b' }}>
                {opt.label}
              </option>
            ))}
          </select>
        );

      // ============================================================
      // === UPDATED: Image field uses ImageUpload component ===
      // ============================================================
      case 'image':
        return (
          <ImageUpload
            value={value}
            onChange={(val) => onChange(field.key, val)}
            placeholder={field.placeholder}
            componentKey={field.key}
          />
        );

      case 'array':
        return (
          <div className="space-y-3">
            {Array.isArray(value) && value.map((item: Record<string, any>, index: number) => (
              <div key={index} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium" style={{ color: 'var(--ult-text-muted)' }}>
                    آیتم {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const newValue = [...value];
                      newValue.splice(index, 1);
                      onChange(field.key, newValue);
                    }}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    حذف
                  </button>
                </div>
                {field.fields?.map((subField) => (
                  <div key={subField.key} className="mb-2 last:mb-0">
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--ult-text-secondary)' }}>
                      {subField.label}
                    </label>
                    {renderSubField(subField, item[subField.key], (val) => {
                      const newValue = [...value];
                      newValue[index] = { ...newValue[index], [subField.key]: val };
                      onChange(field.key, newValue);
                    })}
                  </div>
                ))}
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const newItem: Record<string, any> = {};
                field.fields?.forEach((f) => {
                  newItem[f.key] = f.defaultValue ?? '';
                });
                onChange(field.key, [...(value || []), newItem]);
              }}
              className="w-full rounded-2xl py-2 text-sm font-medium transition hover:bg-white/5 border border-dashed border-white/20"
              style={{ color: 'var(--ult-text-secondary)' }}
            >
              + افزودن آیتم جدید
            </button>
          </div>
        );

      case 'object':
        return (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            {field.fields?.map((subField) => (
              <div key={subField.key} className="mb-2 last:mb-0">
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--ult-text-secondary)' }}>
                  {subField.label}
                </label>
                {renderSubField(subField, value?.[subField.key], (val) => {
                  onChange(field.key, { ...(value || {}), [subField.key]: val });
                })}
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  const renderSubField = (field: FieldBlueprint, val: any, onChangeSub: (val: any) => void) => {
    const error = errors[field.key];

    switch (field.type) {
      case 'text':
      case 'url':
        return (
          <input
            type={field.type === 'url' ? 'url' : 'text'}
            value={val ?? ''}
            onChange={(e) => onChangeSub(e.target.value)}
            placeholder={field.placeholder}
            className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
              color: 'var(--ult-text-primary)',
            }}
          />
        );
      case 'textarea':
        return (
          <textarea
            value={val ?? ''}
            onChange={(e) => onChangeSub(e.target.value)}
            placeholder={field.placeholder}
            rows={2}
            className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 resize-y min-h-[60px]"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
              color: 'var(--ult-text-primary)',
            }}
          />
        );
      case 'number':
        return (
          <input
            type="number"
            value={val ?? 0}
            onChange={(e) => onChangeSub(parseFloat(e.target.value) || 0)}
            min={field.min}
            max={field.max}
            step={field.step}
            className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
              color: 'var(--ult-text-primary)',
            }}
          />
        );
      case 'color':
        return (
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={val || '#000000'}
              onChange={(e) => onChangeSub(e.target.value)}
              className="w-10 h-10 rounded-xl cursor-pointer border-0 p-0"
            />
            <input
              type="text"
              value={val || '#000000'}
              onChange={(e) => onChangeSub(e.target.value)}
              className="flex-1 rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
                color: 'var(--ult-text-primary)',
              }}
            />
          </div>
        );
      case 'select':
        return (
          <select
            value={val ?? ''}
            onChange={(e) => onChangeSub(e.target.value)}
            className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50 appearance-none"
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? '#f87171' : 'rgba(255,255,255,0.08)'}`,
              color: 'var(--ult-text-primary)',
            }}
          >
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value} style={{ color: '#1e293b' }}>
                {opt.label}
              </option>
            ))}
          </select>
        );
      case 'image':
        return (
          <ImageUpload
            value={val ?? ''}
            onChange={(val) => onChangeSub(val)}
            placeholder={field.placeholder}
            componentKey={field.key}
          />
        );
      case 'boolean':
        return (
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={!!val}
              onChange={(e) => onChangeSub(e.target.checked)}
              className="w-5 h-5 rounded-xl accent-primary"
              style={{ accentColor: 'var(--ult-primary)' }}
            />
            <span className="text-sm" style={{ color: 'var(--ult-text-secondary)' }}>
              {field.label}
            </span>
          </label>
        );
      default:
        return <span className="text-xs text-gray-400">نوع {field.type} پشتیبانی نمی‌شود</span>;
    }
  };

  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <div key={field.key}>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ult-text-secondary)' }}>
            {field.label}
            {field.required && <span className="text-red-400 ml-1">*</span>}
          </label>
          {renderField(field)}
          {field.helpText && (
            <p className="text-[10px] mt-1" style={{ color: 'var(--ult-text-muted)' }}>
              {field.helpText}
            </p>
          )}
          {errors[field.key] && (
            <p className="text-xs text-red-400 mt-1">{errors[field.key]}</p>
          )}
        </div>
      ))}
    </div>
  );
}