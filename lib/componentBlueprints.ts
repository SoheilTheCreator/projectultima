// lib/componentBlueprints.ts

// ============================================================
// TYPES
// ============================================================

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'color'
  | 'image'
  | 'url'
  | 'select'
  | 'boolean'
  | 'array'
  | 'object';

export interface FieldBlueprint {
  key: string;
  label: string;
  type: FieldType;
  defaultValue?: any;
  placeholder?: string;
  options?: Array<{ label: string; value: string | number }>; // for 'select'
  fields?: FieldBlueprint[]; // for 'array' or 'object'
  required?: boolean;
  helpText?: string;
  min?: number;
  max?: number;
  step?: number;
}

export interface ComponentBlueprint {
  type: string; // e.g., 'hero', 'grid', 'testimonial', 'banner', 'brand'
  label: string;
  description: string;
  defaultProps: Record<string, any>;
  fields: FieldBlueprint[];
}

// ============================================================
// BLUEPRINTS
// ============================================================

const heroBlueprint: ComponentBlueprint = {
  type: 'hero',
  label: 'Hero Section',
  description: 'اسلایدر بزرگ با تصاویر و دکمه‌های فراخوان',
  defaultProps: {
    title: 'فروشگاه تخصصی دیجیتال',
    subtitle: 'بهترین قیمت‌ها',
    description: 'از لپ‌تاپ و گوشی تا لوازم جانبی و گجت‌های هوشمند.',
    badgeText: '🔥 تخفیف ویژه',
    ctaText: 'شروع خرید',
    ctaLink: '/products',
    ctaSecondaryText: 'درباره ما',
    ctaSecondaryLink: '/about',
    bgColor: '#000000',
    bgOpacity: 0.5,
    titleSize: 'xl',
    descriptionSize: 'lg',
    buttonSize: 'lg',
    imagePosition: 'left',
    autoSlideInterval: 5000,
    slides: [
      {
        id: 1,
        imageUrl: '/images/hero-1.jpg',
        imageAlt: 'اسلاید ۱',
        color: '#f43f5e',
      },
      {
        id: 2,
        imageUrl: '/images/hero-2.jpg',
        imageAlt: 'اسلاید ۲',
        color: '#3b82f6',
      },
    ],
    stats: [
      { label: 'محصولات', value: '۱۰۰۰+' },
      { label: 'مشتری', value: '۵۰K+' },
      { label: 'راضی', value: '۹۸٪' },
    ],
  },
  fields: [
    {
      key: 'title',
      label: 'عنوان اصلی',
      type: 'text',
      required: true,
      placeholder: 'متن عنوان را وارد کنید',
    },
    {
      key: 'subtitle',
      label: 'زیرنویس',
      type: 'text',
      placeholder: 'متن زیرنویس',
    },
    {
      key: 'description',
      label: 'توضیحات',
      type: 'textarea',
      placeholder: 'توضیحات کامل',
    },
    {
      key: 'badgeText',
      label: 'متن نشان',
      type: 'text',
      placeholder: '🔥 تخفیف ویژه',
    },
    {
      key: 'ctaText',
      label: 'متن دکمه اصلی',
      type: 'text',
      required: true,
      placeholder: 'شروع خرید',
    },
    {
      key: 'ctaLink',
      label: 'لینک دکمه اصلی',
      type: 'url',
      placeholder: '/products',
    },
    {
      key: 'ctaSecondaryText',
      label: 'متن دکمه دوم',
      type: 'text',
      placeholder: 'درباره ما',
    },
    {
      key: 'ctaSecondaryLink',
      label: 'لینک دکمه دوم',
      type: 'url',
      placeholder: '/about',
    },
    {
      key: 'bgColor',
      label: 'رنگ پس‌زمینه',
      type: 'color',
      defaultValue: '#000000',
    },
    {
      key: 'bgOpacity',
      label: 'شفافیت پس‌زمینه',
      type: 'number',
      defaultValue: 0.5,
      min: 0,
      max: 1,
      step: 0.05,
    },
    {
      key: 'titleSize',
      label: 'اندازه عنوان',
      type: 'select',
      defaultValue: 'xl',
      options: [
        { label: 'کوچک', value: 'sm' },
        { label: 'متوسط', value: 'md' },
        { label: 'بزرگ', value: 'lg' },
        { label: 'بزرگ‌تر', value: 'xl' },
        { label: 'بزرگ‌ترین', value: '2xl' },
      ],
    },
    {
      key: 'imagePosition',
      label: 'موقعیت تصویر',
      type: 'select',
      defaultValue: 'left',
      options: [
        { label: 'چپ', value: 'left' },
        { label: 'راست', value: 'right' },
      ],
    },
    {
      key: 'autoSlideInterval',
      label: 'سرعت اسلاید (میلی‌ثانیه)',
      type: 'number',
      defaultValue: 5000,
      min: 1000,
      max: 15000,
      step: 500,
      helpText: 'هر چند میلی‌ثانیه اسلاید عوض شود',
    },
    {
      key: 'slides',
      label: 'اسلایدها',
      type: 'array',
      fields: [
        { key: 'id', label: 'ID', type: 'number', defaultValue: 1 },
        { key: 'imageUrl', label: 'آدرس تصویر', type: 'image', placeholder: '/images/slide.jpg' },
        { key: 'imageAlt', label: 'متن جایگزین تصویر', type: 'text', placeholder: 'توضیح تصویر' },
        { key: 'color', label: 'رنگ اسلاید', type: 'color', defaultValue: '#f43f5e' },
      ],
    },
    {
      key: 'stats',
      label: 'آمار',
      type: 'array',
      fields: [
        { key: 'label', label: 'برچسب', type: 'text', placeholder: 'محصولات' },
        { key: 'value', label: 'مقدار', type: 'text', placeholder: '۱۰۰۰+' },
      ],
    },
  ],
};

// ============================================================

const productGridBlueprint: ComponentBlueprint = {
  type: 'grid',
  label: 'شبکه محصولات',
  description: 'نمایش محصولات در یک شبکه ۴×۴ با سایزهای مختلف',
  defaultProps: {
    title: 'محصولات پرفروش',
    subtitle: 'بهترین انتخاب‌های هفته',
    ctaText: 'مشاهده همه محصولات',
    ctaLink: '/products',
    bgColor: '#000000',
    bgOpacity: 0.2,
    glassmorph: true,
    items: [
      {
        id: 1,
        product: {
          id: 1,
          title: 'لپ‌تاپ ایسوس ROG',
          description: 'Intel i9, 32GB, 1TB SSD',
          imageUrl: '/images/product-1.jpg',
          price: 45000000,
          oldPrice: 52000000,
          badge: '🔥 تخفیف ویژه',
          rating: 4.8,
          ctaUrl: '/products/1',
        },
        color: '#f43f5e',
        size: 'large',
        gridPosition: { colStart: 1, rowStart: 1 },
      },
      {
        id: 2,
        product: {
          id: 2,
          title: 'هدفون سونی WH-1000XM5',
          description: 'حذف نویز، باتری ۳۰ ساعته',
          imageUrl: '/images/product-2.jpg',
          price: 12000000,
          rating: 4.9,
          ctaUrl: '/products/2',
        },
        color: '#3b82f6',
        size: 'small',
        gridPosition: { colStart: 3, rowStart: 1 },
      },
    ],
  },
  fields: [
    { key: 'title', label: 'عنوان', type: 'text', required: true },
    { key: 'subtitle', label: 'زیرنویس', type: 'text' },
    { key: 'ctaText', label: 'متن دکمه', type: 'text', placeholder: 'مشاهده همه' },
    { key: 'ctaLink', label: 'لینک دکمه', type: 'url', placeholder: '/products' },
    { key: 'bgColor', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#000000' },
    { key: 'bgOpacity', label: 'شفافیت پس‌زمینه', type: 'number', defaultValue: 0.2, min: 0, max: 1, step: 0.05 },
    { key: 'glassmorph', label: 'گلس‌مورفیسم', type: 'boolean', defaultValue: true },
    {
      key: 'items',
      label: 'محصولات',
      type: 'array',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        {
          key: 'product',
          label: 'اطلاعات محصول',
          type: 'object',
          fields: [
            { key: 'id', label: 'ID محصول', type: 'number' },
            { key: 'title', label: 'عنوان محصول', type: 'text' },
            { key: 'description', label: 'توضیحات', type: 'text' },
            { key: 'imageUrl', label: 'تصویر', type: 'image' },
            { key: 'price', label: 'قیمت', type: 'number' },
            { key: 'oldPrice', label: 'قیمت قبلی', type: 'number' },
            { key: 'badge', label: 'نشان', type: 'text' },
            { key: 'rating', label: 'امتیاز', type: 'number', min: 0, max: 5, step: 0.1 },
            { key: 'ctaUrl', label: 'لینک محصول', type: 'url' },
          ],
        },
        { key: 'color', label: 'رنگ کارت', type: 'color', defaultValue: '#f43f5e' },
        {
          key: 'size',
          label: 'سایز کارت',
          type: 'select',
          options: [
            { label: 'کوچک (1x1)', value: 'small' },
            { label: 'بزرگ (2x2)', value: 'large' },
          ],
        },
        {
          key: 'gridPosition',
          label: 'موقعیت در گرید',
          type: 'object',
          fields: [
            { key: 'colStart', label: 'ستون شروع', type: 'number', min: 1, max: 4 },
            { key: 'rowStart', label: 'ردیف شروع', type: 'number', min: 1, max: 4 },
          ],
        },
      ],
    },
  ],
};

// ============================================================

const testimonialBlueprint: ComponentBlueprint = {
  type: 'testimonial',
  label: 'نظرات مشتریان',
  description: 'نمایش اسلایدی از نظرات و امتیازات',
  defaultProps: {
    title: 'نظرات مشتریان',
    subtitle: 'آنچه دیگران درباره ما می‌گویند',
    autoSlideInterval: 3000,
    bgColor: '#000000',
    bgOpacity: 0.1,
    rotateDeg: 45,
    scale: 1,
    bgScale: 1,
    glassmorph: true,
    testimonials: [
      {
        id: 1,
        name: 'احمد رضایی',
        role: 'مدیر عامل',
        avatar: '/avatars/1.jpg',
        content: 'کیفیت محصولات فوق‌العاده بود. حتماً دوباره خرید می‌کنم.',
        rating: 5,
        date: '۱۴۰۳/۰۱/۱۵',
        color: '#f43f5e',
      },
    ],
  },
  fields: [
    { key: 'title', label: 'عنوان', type: 'text', required: true },
    { key: 'subtitle', label: 'زیرنویس', type: 'text' },
    { key: 'autoSlideInterval', label: 'سرعت اسلاید (ms)', type: 'number', defaultValue: 3000, min: 1000, max: 15000, step: 500 },
    { key: 'bgColor', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#000000' },
    { key: 'bgOpacity', label: 'شفافیت پس‌زمینه', type: 'number', defaultValue: 0.1, min: 0, max: 1, step: 0.05 },
    { key: 'rotateDeg', label: 'چرخش پس‌زمینه', type: 'number', defaultValue: 45, min: -90, max: 90, step: 1 },
    { key: 'scale', label: 'بزرگنمایی کارت', type: 'number', defaultValue: 1, min: 0.5, max: 1.5, step: 0.05 },
    { key: 'bgScale', label: 'بزرگنمایی پس‌زمینه', type: 'number', defaultValue: 1, min: 0.5, max: 1.5, step: 0.05 },
    { key: 'glassmorph', label: 'گلس‌مورفیسم', type: 'boolean', defaultValue: true },
    {
      key: 'testimonials',
      label: 'نظرات',
      type: 'array',
      fields: [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'name', label: 'نام', type: 'text', required: true },
        { key: 'role', label: 'سمت', type: 'text' },
        { key: 'avatar', label: 'آواتار', type: 'image' },
        { key: 'content', label: 'متن نظر', type: 'textarea', required: true },
        { key: 'rating', label: 'امتیاز', type: 'number', min: 0, max: 5, step: 0.5, defaultValue: 5 },
        { key: 'date', label: 'تاریخ', type: 'text', placeholder: '۱۴۰۳/۰۱/۱۵' },
        { key: 'color', label: 'رنگ', type: 'color', defaultValue: '#f43f5e' },
      ],
    },
  ],
};

// ============================================================

const promoBannerBlueprint: ComponentBlueprint = {
  type: 'banner',
  label: 'بنر تبلیغاتی',
  description: 'یک بنر با تصویر، متن و دکمه',
  defaultProps: {
    title: 'تخفیف ویژه تابستانه',
    subtitle: 'تا ۵۰٪ تخفیف',
    description: 'با کد تخفیف SUMMER50 از تخفیف ویژه خرید اول استفاده کنید.',
    imageUrl: '/images/promo-1.jpg',
    imageAlt: 'تخفیف تابستانه',
    imagePosition: 'right',
    ctaText: 'همین حالا خرید کنید',
    ctaLink: '/products/summer-sale',
    ctaSecondaryText: 'بیشتر بدانید',
    ctaSecondaryLink: '/about',
    badgeText: '🔥 پیشنهاد ویژه',
    color: '#f43f5e',
    bgColor: '#000000',
    bgOpacity: 0.2,
    titleSize: '3xl',
    descriptionSize: 'lg',
    glassmorph: false,
  },
  fields: [
    { key: 'title', label: 'عنوان', type: 'text', required: true },
    { key: 'subtitle', label: 'زیرنویس', type: 'text' },
    { key: 'description', label: 'توضیحات', type: 'textarea' },
    { key: 'imageUrl', label: 'تصویر', type: 'image' },
    { key: 'imageAlt', label: 'متن جایگزین تصویر', type: 'text' },
    {
      key: 'imagePosition',
      label: 'موقعیت تصویر',
      type: 'select',
      defaultValue: 'right',
      options: [
        { label: 'چپ', value: 'left' },
        { label: 'راست', value: 'right' },
        { label: 'بالا', value: 'top' },
        { label: 'پایین', value: 'bottom' },
      ],
    },
    { key: 'ctaText', label: 'متن دکمه اصلی', type: 'text', placeholder: 'همین حالا خرید کنید' },
    { key: 'ctaLink', label: 'لینک دکمه اصلی', type: 'url', placeholder: '/products' },
    { key: 'ctaSecondaryText', label: 'متن دکمه دوم', type: 'text', placeholder: 'بیشتر بدانید' },
    { key: 'ctaSecondaryLink', label: 'لینک دکمه دوم', type: 'url', placeholder: '/about' },
    { key: 'badgeText', label: 'متن نشان', type: 'text', placeholder: '🔥 پیشنهاد ویژه' },
    { key: 'color', label: 'رنگ اصلی', type: 'color', defaultValue: '#f43f5e' },
    { key: 'bgColor', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#000000' },
    { key: 'bgOpacity', label: 'شفافیت پس‌زمینه', type: 'number', defaultValue: 0.2, min: 0, max: 1, step: 0.05 },
    {
      key: 'titleSize',
      label: 'اندازه عنوان',
      type: 'select',
      defaultValue: '3xl',
      options: [
        { label: 'کوچک', value: 'sm' },
        { label: 'متوسط', value: 'md' },
        { label: 'بزرگ', value: 'lg' },
        { label: 'بزرگ‌تر', value: 'xl' },
        { label: 'بزرگ‌ترین', value: '2xl' },
        { label: 'غول‌آسا', value: '3xl' },
      ],
    },
    {
      key: 'descriptionSize',
      label: 'اندازه توضیحات',
      type: 'select',
      defaultValue: 'lg',
      options: [
        { label: 'کوچک', value: 'sm' },
        { label: 'متوسط', value: 'md' },
        { label: 'بزرگ', value: 'lg' },
      ],
    },
    { key: 'glassmorph', label: 'گلس‌مورفیسم', type: 'boolean', defaultValue: false },
  ],
};

// ============================================================

const brandStripBlueprint: ComponentBlueprint = {
  type: 'brand',
  label: 'ردیف برندها',
  description: 'اسکرول افقی نامحدود از لوگو برندها',
  defaultProps: {
    speed: 80,
    direction: 'left',
    logoHeight: 60,
    gap: 40,
    pauseOnHover: true,
    hoverSpeed: 0,
    fadeOut: true,
    fadeOutColor: '#000000',
    glassmorph: true,
    bgColor: '#000000',
    bgOpacity: 0.15,
    logos: [
      { src: '/brands/brand1.svg', alt: 'برند ۱', href: '' },
      { src: '/brands/brand2.svg', alt: 'برند ۲', href: '' },
      { src: '/brands/brand3.svg', alt: 'برند ۳', href: '' },
    ],
  },
  fields: [
    { key: 'speed', label: 'سرعت حرکت (px/s)', type: 'number', defaultValue: 80, min: 10, max: 300, step: 5 },
    {
      key: 'direction',
      label: 'جهت حرکت',
      type: 'select',
      defaultValue: 'left',
      options: [
        { label: 'چپ', value: 'left' },
        { label: 'راست', value: 'right' },
      ],
    },
    { key: 'logoHeight', label: 'ارتفاع لوگو (px)', type: 'number', defaultValue: 60, min: 20, max: 200, step: 5 },
    { key: 'gap', label: 'فاصله بین لوگوها (px)', type: 'number', defaultValue: 40, min: 0, max: 100, step: 5 },
    { key: 'pauseOnHover', label: 'توقف هنگام هاور', type: 'boolean', defaultValue: true },
    { key: 'hoverSpeed', label: 'سرعت هنگام هاور (0 = توقف)', type: 'number', defaultValue: 0, min: 0, max: 200, step: 5 },
    { key: 'fadeOut', label: 'محو شدن در لبه‌ها', type: 'boolean', defaultValue: true },
    { key: 'fadeOutColor', label: 'رنگ محو شدن', type: 'color', defaultValue: '#000000' },
    { key: 'glassmorph', label: 'گلس‌مورفیسم', type: 'boolean', defaultValue: true },
    { key: 'bgColor', label: 'رنگ پس‌زمینه', type: 'color', defaultValue: '#000000' },
    { key: 'bgOpacity', label: 'شفافیت پس‌زمینه', type: 'number', defaultValue: 0.15, min: 0, max: 1, step: 0.05 },
    {
      key: 'logos',
      label: 'لوگوها',
      type: 'array',
      fields: [
        { key: 'src', label: 'آدرس تصویر', type: 'image', required: true },
        { key: 'alt', label: 'متن جایگزین', type: 'text', required: true },
        { key: 'href', label: 'لینک (اختیاری)', type: 'url', placeholder: '/brands/brand' },
      ],
    },
  ],
};

// ============================================================
// REGISTRY
// ============================================================

export const blueprintRegistry: Record<string, ComponentBlueprint> = {
  hero: heroBlueprint,
  grid: productGridBlueprint,
  testimonial: testimonialBlueprint,
  banner: promoBannerBlueprint,
  brand: brandStripBlueprint,
};

// ============================================================
// HELPERS
// ============================================================

export function getBlueprint(type: string): ComponentBlueprint | null {
  return blueprintRegistry[type] || null;
}

export function getDefaultProps(type: string): Record<string, any> {
  const blueprint = getBlueprint(type);
  return blueprint?.defaultProps || {};
}

export function getComponentTypes(): string[] {
  return Object.keys(blueprintRegistry);
}