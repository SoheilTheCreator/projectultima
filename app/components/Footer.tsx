import Link from 'next/link';
import navData from '@/app/data/nav.json';

export default function Footer() {
  const links = navData.links;

  return (
    <footer
      className="relative z-20 w-full border-t backdrop-blur-md"
      style={{
        backgroundColor: 'var(--ult-header-bg, #180d0d)',
        borderColor: 'var(--ult-border-light, rgba(190,18,60,0.2))',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h3
              className="mb-4 text-sm font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ult-text-muted, #94a3b8)' }}
            >
              درباره ما
            </h3>
            <p className="text-sm" style={{ color: 'var(--ult-text-secondary, #cbd5e1)' }}>
              فروشگاه آنلاین ارائه‌دهنده بهترین محصولات با کیفیت و قیمت مناسب.
            </p>
          </div>

          <div>
            <h3
              className="mb-4 text-sm font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ult-text-muted, #94a3b8)' }}
            >
              لینک‌های سریع
            </h3>
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-sm transition"
                    style={{ color: 'var(--ult-text-secondary, #cbd5e1)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--ult-text-primary, #ffffff)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--ult-text-secondary, #cbd5e1)';
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3
              className="mb-4 text-sm font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ult-text-muted, #94a3b8)' }}
            >
              تماس با ما
            </h3>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--ult-text-secondary, #cbd5e1)' }}>
              <li>ایمیل: info@shop.com</li>
              <li>تلفن: ۰۲۱-۱۲۳۴-۵۶۷۸</li>
              <li>آدرس: تهران، خیابان آزادی</li>
            </ul>
          </div>
        </div>

        <div
          className="mt-8 border-t pt-6 text-center text-xs"
          style={{
            borderColor: 'var(--ult-border-light, rgba(190,18,60,0.2))',
            color: 'var(--ult-text-muted, #94a3b8)',
          }}
        >
          &copy; {new Date().getFullYear()} فروشگاه. تمامی حقوق محفوظ است.
        </div>
      </div>
    </footer>
  );
}