'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiUrl } from '@/lib/config';
import { StepAuth } from './stepAuth';
import { StepBrand } from './StepBrand';
import { StepContact } from './StepContact';
import { StepHomepage } from './StepHomepage';
import { StepShop } from './StepShop';
import { Summary } from './Summery';
import themesData from '@/app/data/theme.json';

type TemplateKey = keyof typeof themesData;

// ============================================================
// SUPPORT PHONE NUMBER (for activation calls)
// ============================================================
const SUPPORT_PHONE = '+989033284765';

export function SetupWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientId, setClientId] = useState<number | null>(null);
  const [adminExists, setAdminExists] = useState<boolean | null>(null);

  // ===== FORM STATE =====
  // Step 1
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Step 2 (username + fullname + brand + theme)
  const [username, setUsername] = useState('');
  const [fullname, setFullname] = useState('');
  const [brandName, setBrandName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [template, setTemplate] = useState<TemplateKey>('Neon Cyber');

  // Step 3
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [address, setAddress] = useState('');
  const [instagram, setInstagram] = useState('');
  const [telegram, setTelegram] = useState('');

  // Step 4
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroCtaText, setHeroCtaText] = useState('');
  const [heroCtaLink, setHeroCtaLink] = useState('/products');

  // Step 5
  const [currency, setCurrency] = useState('تومان');
  const [shippingCost, setShippingCost] = useState(0);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [paymentMethods, setPaymentMethods] = useState<string[]>(['cod']);
  const [shippingZones, setShippingZones] = useState('تهران، مشهد، اصفهان');

  // ===== Summary data (from DB) =====
  const [accountTier, setAccountTier] = useState<string>('');
  const [maxAdmins, setMaxAdmins] = useState<number>(0);
  const [maxProducts, setMaxProducts] = useState<number>(0);

  const totalSteps = 6;

  // ============================================================
  // HELPERS
  // ============================================================

  const handleChange = (field: string, value: any) => {
    const setters: Record<string, (v: any) => void> = {
      phone: setPhone,
      password: setPassword,
      username: setUsername,
      fullname: setFullname,
      brandName: setBrandName,
      logoUrl: setLogoUrl,
      faviconUrl: setFaviconUrl,
      template: setTemplate,
      contactEmail: setContactEmail,
      contactPhone: setContactPhone,
      address: setAddress,
      instagram: setInstagram,
      telegram: setTelegram,
      heroTitle: setHeroTitle,
      heroSubtitle: setHeroSubtitle,
      heroCtaText: setHeroCtaText,
      heroCtaLink: setHeroCtaLink,
      currency: setCurrency,
      shippingCost: setShippingCost,
      freeShippingThreshold: setFreeShippingThreshold,
      taxRate: setTaxRate,
      paymentMethods: setPaymentMethods,
      shippingZones: setShippingZones,
      error: setError,
    };
    if (setters[field]) setters[field](value);
  };

  const callSetup = async (stepNumber: number, payload: any, action?: string) => {
    setLoading(true);
    setError(null);
    try {
      let url = apiUrl(`/setup/setup.php?step=${stepNumber}`);
      if (action) url += `&action=${action}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok) {
        if (json.client_id) setClientId(json.client_id);
        return json;
      } else {
        throw new Error(json.message || 'خطا در ارتباط با سرور');
      }
    } catch (err: any) {
      setError(err.message || 'خطای شبکه');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // STEP HANDLERS
  // ============================================================

  const handleStep1Check = async () => {
    if (!phone) { setError('شماره موبایل الزامی است'); return; }
    if (!password) { setError('رمز عبور الزامی است'); return; }

    try {
      const json = await callSetup(1, { phone, password }, 'check');
      if (json.exists) {
        setAdminExists(true);
        setClientId(json.client_id);
      } else {
        setAdminExists(false);
      }
    } catch (err) {
      // error already set
    }
  };

  // No onActivate – we use the support call link instead

  const handleStep2 = async () => {
    if (!username.trim()) { setError('نام کاربری الزامی است'); return; }
    if (!brandName.trim()) { setError('نام برند الزامی است'); return; }

    try {
      await callSetup(2, {
        client_id: clientId,
        username,
        fullname: fullname || null,
        brand_name: brandName,
        logo_url: logoUrl || null,
        favicon_url: faviconUrl || null,
        template,
      });
      setStep(3);
    } catch (err) {
      // error already set
    }
  };

  const handleStep3 = async () => {
    if (!contactEmail) { setError('ایمیل الزامی است'); return; }

    try {
      await callSetup(3, {
        client_id: clientId,
        contact_email: contactEmail,
        contact_phone: contactPhone || null,
        address: address || null,
        social_links: {
          instagram: instagram || null,
          telegram: telegram || null,
        },
      });
      setStep(4);
    } catch (err) {
      // error already set
    }
  };

  const handleStep4 = async () => {
    if (!heroTitle) { setError('عنوان صفحه اصلی الزامی است'); return; }

    try {
      await callSetup(4, {
        client_id: clientId,
        hero_title: heroTitle,
        hero_subtitle: heroSubtitle || null,
        hero_cta_text: heroCtaText || 'شروع خرید',
        hero_cta_link: heroCtaLink || '/products',
      });
      setStep(5);
    } catch (err) {
      // error already set
    }
  };

  const handleStep5 = async () => {
    try {
      await callSetup(5, {
        client_id: clientId,
        currency,
        shipping_cost: shippingCost,
        free_shipping_threshold: freeShippingThreshold,
        tax_rate: taxRate,
        payment_methods: paymentMethods,
        shipping_zones: shippingZones.split('،').map((s) => s.trim()).filter(Boolean),
      });
      await fetchClientInfo();
      setStep(6);
    } catch (err) {
      // error already set
    }
  };

  const handleSkipBanking = () => {
    fetchClientInfo();
    setStep(6);
  };

  const fetchClientInfo = async () => {
    try {
      const payload = {
        tableName: 'clients',
        idColumn: 'XID',
        where: `XID = ${clientId}`,
        limit: 1,
      };
      const res = await fetch(apiUrl('/CRUD/read.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.status === 'success' && json.data.length > 0) {
        const client = json.data[0];
        setAccountTier(client.subscription_tier || 'basic');
        setMaxAdmins(client.max_admins || 5);
        setMaxProducts(client.max_products || 100);
      }
    } catch (err) {
      console.error('Failed to fetch client info:', err);
    }
  };

  const handleFinish = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(apiUrl(`/setup/setup.php?step=complete`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId }),
      });
      const json = await res.json();
      if (res.ok) {
        router.push('/dashboard');
      } else {
        throw new Error(json.message || 'خطا در تکمیل تنظیمات');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
    setError(null);
  };

  // ============================================================
  // RENDER STEP
  // ============================================================

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <StepAuth
            phone={phone}
            password={password}
            loading={loading}
            error={error}
            adminExists={adminExists}
            supportPhone={SUPPORT_PHONE}
            onChange={handleChange}
            onCheck={handleStep1Check}
            onNext={() => setStep(2)}
          />
        );
      case 2:
        return (
          <StepBrand
            username={username}
            fullname={fullname}
            brandName={brandName}
            logoUrl={logoUrl}
            faviconUrl={faviconUrl}
            template={template}
            onChange={handleChange}
            onNext={handleStep2}
            onPrev={handlePrev}
            loading={loading}
            error={error}
          />
        );
      case 3:
        return (
          <StepContact
            contactEmail={contactEmail}
            contactPhone={contactPhone}
            address={address}
            instagram={instagram}
            telegram={telegram}
            onChange={handleChange}
            onNext={handleStep3}
            onPrev={handlePrev}
            loading={loading}
            error={error}
          />
        );
      case 4:
        return (
          <StepHomepage
            heroTitle={heroTitle}
            heroSubtitle={heroSubtitle}
            heroCtaText={heroCtaText}
            heroCtaLink={heroCtaLink}
            onChange={handleChange}
            onNext={handleStep4}
            onPrev={handlePrev}
            loading={loading}
            error={error}
          />
        );
      case 5:
        return (
          <StepShop
            currency={currency}
            shippingCost={shippingCost}
            freeShippingThreshold={freeShippingThreshold}
            taxRate={taxRate}
            paymentMethods={paymentMethods}
            shippingZones={shippingZones}
            onChange={handleChange}
            onNext={handleStep5}
            onPrev={handlePrev}
            onSkip={handleSkipBanking}
            loading={loading}
            error={error}
          />
        );
      case 6:
        return (
          <Summary
            brandName={brandName}
            template={template}
            contactEmail={contactEmail}
            contactPhone={contactPhone}
            heroTitle={heroTitle}
            currency={currency}
            paymentMethods={paymentMethods}
            accountTier={accountTier}
            maxAdmins={maxAdmins}
            maxProducts={maxProducts}
            onFinish={handleFinish}
            onPrev={handlePrev}
            loading={loading}
            error={error}
          />
        );
      default:
        return null;
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div
      className="w-full max-w-lg rounded-3xl p-6 sm:p-8"
      style={{
        backgroundColor: 'var(--ult-card-bg, #1f0f0f)',
        border: '1px solid var(--ult-border-light, rgba(190,18,60,0.2))',
        boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
      }}
    >
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--ult-text-primary)' }}>
          راه‌اندازی فروشگاه
        </h1>
        <div className="flex items-center justify-center gap-2 mt-3">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all ${
                s === step
                  ? 'w-8 bg-ult-primary'
                  : s < step
                  ? 'w-4 bg-green-500'
                  : 'w-4 bg-white/20'
              }`}
            />
          ))}
        </div>
        <p className="text-xs mt-2" style={{ color: 'var(--ult-text-muted)' }}>
          مرحله {step} از {totalSteps}
        </p>
      </div>

      {/* Step Content */}
      {renderStep()}
    </div>
  );
}