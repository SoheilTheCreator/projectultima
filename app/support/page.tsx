'use client';

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  Mail,
  Phone,
  Clock,
  Send,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  HelpCircle,
  MessageCircle,
  Headphones,
  Zap,
  Shield,
  Clock as ClockIcon,
  ThumbsUp,
} from "lucide-react";

// ============================================================
// TYPES
// ============================================================

interface FAQItem {
  id: string | number;
  question: string;
  answer: string;
}

interface IssueType {
  value: string;
  label: string;
}

interface SupportPageProps {
  faqItems?: FAQItem[];
  issueTypes?: IssueType[];
}

// ============================================================
// DEFAULT DATA
// ============================================================

const defaultFaqItems: FAQItem[] = [
  {
    id: 1,
    question: "چگونه می‌توانم سفارش خود را پیگیری کنم؟",
    answer: "برای پیگیری سفارش، وارد حساب کاربری خود شوید و از بخش 'سفارشات' وضعیت سفارش خود را مشاهده کنید. همچنین کد رهگیری برای شما ارسال خواهد شد.",
  },
  {
    id: 2,
    question: "مدت زمان ارسال سفارش چقدر است؟",
    answer: "سفارشات معمولاً بین ۲ تا ۵ روز کاری ارسال می‌شوند. برای شهرهای بزرگ، ارسال در سریع‌ترین زمان ممکن انجام می‌شود.",
  },
  {
    id: 3,
    question: "چگونه می‌توانم کالای خود را مرجوع کنم؟",
    answer: "در صورت وجود مشکل در کالا، ظرف ۷ روز کاری می‌توانید از طریق بخش 'بازگشت کالا' در حساب کاربری درخواست مرجوعی ثبت کنید. تیم ما در سریع‌ترین زمان با شما تماس خواهد گرفت.",
  },
  {
    id: 4,
    question: "آیا امکان پرداخت در محل وجود دارد؟",
    answer: "بله، امکان پرداخت در محل برای برخی از شهرها وجود دارد. در هنگام ثبت سفارش، گزینه پرداخت در محل را انتخاب کنید.",
  },
  {
    id: 5,
    question: "چگونه با پشتیبانی تماس بگیرم؟",
    answer: "می‌توانید از طریق فرم زیر، شماره تلفن ۰۲۱-۱۲۳۴-۵۶۷۸ یا ایمیل support@shop.com با ما در ارتباط باشید.",
  },
];

const defaultIssueTypes: IssueType[] = [
  { value: "delivery", label: "مشکل ارسال" },
  { value: "defective", label: "کالای معیوب" },
  { value: "payment", label: "مشکل پرداخت" },
  { value: "return", label: "بازگشت کالا" },
  { value: "other", label: "سایر" },
];

// ============================================================
// COMPONENT
// ============================================================

export default function SupportPage({
  faqItems = defaultFaqItems,
  issueTypes = defaultIssueTypes,
}: SupportPageProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    orderNumber: "",
    issueType: "",
    priority: "normal",
    message: "",
  });

  const [openFaqId, setOpenFaqId] = useState<string | number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsSuccess(false);
    setIsError(false);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setIsSuccess(true);
      setFormData({
        name: "",
        email: "",
        orderNumber: "",
        issueType: "",
        priority: "normal",
        message: "",
      });
    } catch {
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleFaq = (id: string | number) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  // ============================================================
  // STATS
  // ============================================================

  const stats = [
    {
      icon: <ClockIcon className="h-5 w-5" />,
      label: "میانگین پاسخگویی",
      value: "۲۴ ساعت",
      color: "#3b82f6",
    },
    {
      icon: <ThumbsUp className="h-5 w-5" />,
      label: "رضایت مشتریان",
      value: "۹۸٪",
      color: "#22c55e",
    },
    {
      icon: <Headphones className="h-5 w-5" />,
      label: "تیکت‌های فعال",
      value: "۱۲",
      color: "#f59e0b",
    },
    {
      icon: <Shield className="h-5 w-5" />,
      label: "تضمین پاسخگویی",
      value: "۱۰۰٪",
      color: "#a855f7",
    },
  ];

  // ============================================================
  // DIRECT CONTACT
  // ============================================================

  const directContacts = [
    {
      icon: <Phone className="h-5 w-5" />,
      title: "تماس تلفنی",
      value: "۰۲۱-۱۲۳۴-۵۶۷۸",
      color: "#f43f5e",
      link: "tel:02112345678",
    },
    {
      icon: <MessageCircle className="h-5 w-5" />,
      title: "واتساپ",
      value: "۰۹۱۲-۳۴۵-۶۷۸۹",
      color: "#22c55e",
      link: "https://wa.me/989123456789",
    },
    {
      icon: <Mail className="h-5 w-5" />,
      title: "ایمیل پشتیبانی",
      value: "support@shop.com",
      color: "#3b82f6",
      link: "mailto:support@shop.com",
    },
  ];

  // ============================================================
  // PRIORITY COLORS
  // ============================================================

  const priorityColors = {
    normal: { bg: "rgba(59,130,246,0.2)", border: "rgba(59,130,246,0.3)", color: "#3b82f6" },
    urgent: { bg: "rgba(245,158,11,0.2)", border: "rgba(245,158,11,0.3)", color: "#f59e0b" },
    critical: { bg: "rgba(244,63,94,0.2)", border: "rgba(244,63,94,0.3)", color: "#f43f5e" },
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      {/* ===== BACKGROUND ===== */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundColor: "#0a0a0f",
          opacity: 0.6,
        }}
      />

      {/* ===== DECORATIVE BLOBS ===== */}
      <div
        className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-35 blur-3xl"
        style={{ backgroundColor: "#3b82f6" }}
      />
      <div
        className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-25 blur-3xl"
        style={{ backgroundColor: "#a855f7" }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-15 blur-3xl"
        style={{ backgroundColor: "#f43f5e" }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ===== HEADER ===== */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 sm:mb-14 lg:mb-16"
        >
          <span
            className="inline-block px-4 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider mb-3"
            style={{
              backgroundColor: "rgba(59,130,246,0.2)",
              color: "#3b82f6",
              border: "1px solid rgba(59,130,246,0.2)",
            }}
          >
            <Headphones className="inline h-3 w-3 mr-1.5" />
            پشتیبانی ۲۴/۷
          </span>
          <h1
            className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mt-2"
            style={{ color: "var(--ult-text-primary)" }}
          >
            مرکز پشتیبانی
          </h1>
          <p
            className="mt-3 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed"
            style={{ color: "var(--ult-text-secondary)" }}
          >
            تیم پشتیبانی ما آماده پاسخگویی به سوالات و مشکلات شماست. لطفاً فرم زیر را تکمیل کنید تا در سریع‌ترین زمان ممکن پاسخ دریافت کنید.
          </p>
        </motion.div>

        {/* ===== STATS ===== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-10 sm:mb-14 lg:mb-16"
        >
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-4 sm:p-5 text-center transition-all hover:scale-105"
              style={{
                backgroundColor: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.15)",
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2"
                style={{
                  backgroundColor: `${stat.color}20`,
                  color: stat.color,
                }}
              >
                {stat.icon}
              </div>
              <p
                className="text-xl sm:text-2xl font-bold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </p>
              <p
                className="text-[10px] sm:text-xs"
                style={{ color: "var(--ult-text-muted)" }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>

        {/* ===== MAIN CONTENT ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
          {/* ===== LEFT - FORM ===== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-2"
          >
            <div
              className="rounded-3xl p-6 sm:p-8 lg:p-10"
              style={{
                backgroundColor: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              }}
            >
              <div className="flex items-center gap-3 mb-4 sm:mb-6">
                <div
                  className="p-2 rounded-xl"
                  style={{
                    backgroundColor: "rgba(59,130,246,0.2)",
                    color: "#3b82f6",
                  }}
                >
                  <HelpCircle className="h-5 w-5" />
                </div>
                <h2
                  className="text-lg sm:text-xl font-bold"
                  style={{ color: "var(--ult-text-primary)" }}
                >
                  ثبت تیکت پشتیبانی
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                {/* ===== ROW: NAME + EMAIL ===== */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: "var(--ult-text-secondary)" }}
                    >
                      نام و نام خانوادگی
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "var(--ult-text-primary)",
                      }}
                      placeholder="نام خود را وارد کنید"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: "var(--ult-text-secondary)" }}
                    >
                      آدرس ایمیل
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "var(--ult-text-primary)",
                      }}
                      placeholder="ایمیل خود را وارد کنید"
                    />
                  </div>
                </div>

                {/* ===== ROW: ORDER NUMBER + ISSUE TYPE ===== */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label
                      htmlFor="orderNumber"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: "var(--ult-text-secondary)" }}
                    >
                      شماره سفارش <span className="text-[10px]" style={{ color: "var(--ult-text-muted)" }}>(اختیاری)</span>
                    </label>
                    <input
                      type="text"
                      id="orderNumber"
                      name="orderNumber"
                      value={formData.orderNumber}
                      onChange={handleChange}
                      className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-primary/50"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "var(--ult-text-primary)",
                      }}
                      placeholder="مثال: #ORD-۱۲۳۴۵"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="issueType"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: "var(--ult-text-secondary)" }}
                    >
                      نوع مشکل
                    </label>
                    <select
                      id="issueType"
                      name="issueType"
                      value={formData.issueType}
                      onChange={handleChange}
                      required
                      className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all appearance-none focus:ring-2 focus:ring-primary/50"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "var(--ult-text-primary)",
                      }}
                    >
                      <option value="" style={{ color: "#94a3b8" }}>
                        انتخاب نوع مشکل
                      </option>
                      {issueTypes.map((type) => (
                        <option
                          key={type.value}
                          value={type.value}
                          style={{ color: "#1e293b" }}
                        >
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* ===== PRIORITY ===== */}
                <div>
                  <label
                    htmlFor="priority"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--ult-text-secondary)" }}
                  >
                    اولویت
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {["normal", "urgent", "critical"].map((p) => {
                      const colors = priorityColors[p as keyof typeof priorityColors];
                      const labels = {
                        normal: "معمولی",
                        urgent: "فوری",
                        critical: "بحرانی",
                      };
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, priority: p })
                          }
                          className={`rounded-2xl px-3 py-2.5 text-xs sm:text-sm font-medium transition-all ${
                            formData.priority === p ? "ring-2 ring-offset-2 ring-offset-transparent" : ""
                          }`}
                          style={{
                            backgroundColor:
                              formData.priority === p
                                ? colors.bg
                                : "rgba(255,255,255,0.04)",
                            border: `1px solid ${
                              formData.priority === p
                                ? colors.border
                                : "rgba(255,255,255,0.06)"
                            }`,
                            color:
                              formData.priority === p
                                ? colors.color
                                : "var(--ult-text-muted)",
                          }}
                        >
                          {labels[p as keyof typeof labels]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ===== MESSAGE ===== */}
                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--ult-text-secondary)" }}
                  >
                    توضیحات مشکل
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={4}
                    className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all resize-y min-h-[100px] focus:ring-2 focus:ring-primary/50"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "var(--ult-text-primary)",
                    }}
                    placeholder="مشکل خود را به طور کامل توضیح دهید..."
                  />
                </div>

                {/* ===== SUBMIT ===== */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold transition-all hover:scale-105 hover:shadow-xl disabled:opacity-70"
                    style={{
                      backgroundColor: "var(--ult-primary)",
                      color: "#ffffff",
                      boxShadow: "0 0 60px rgba(244,63,94,0.4)",
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        در حال ارسال...
                      </>
                    ) : isSuccess ? (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        ارسال شد!
                      </>
                    ) : isError ? (
                      <>
                        <AlertCircle className="h-4 w-4" />
                        خطا! دوباره تلاش کنید
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        ارسال تیکت
                      </>
                    )}
                  </button>

                  {isSuccess && (
                    <p className="text-sm font-medium" style={{ color: "#22c55e" }}>
                      تیکت شما با موفقیت ثبت شد. به زودی با شما تماس می‌گیریم.
                    </p>
                  )}
                  {isError && (
                    <p className="text-sm font-medium" style={{ color: "#f87171" }}>
                      خطا در ارسال. لطفاً دوباره تلاش کنید.
                    </p>
                  )}
                </div>
              </form>
            </div>
          </motion.div>

          {/* ===== RIGHT - DIRECT CONTACT ===== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-1 space-y-4 sm:space-y-5"
          >
            <div
              className="rounded-3xl p-6 sm:p-8"
              style={{
                backgroundColor: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              }}
            >
              <h3
                className="text-sm font-bold mb-4"
                style={{ color: "var(--ult-text-primary)" }}
              >
                <MessageCircle className="inline h-4 w-4 mr-2" />
                ارتباط مستقیم
              </h3>

              <div className="space-y-3">
                {directContacts.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-2xl transition-all hover:bg-white/5"
                  >
                    <div
                      className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: `${item.color}20`,
                        color: item.color,
                      }}
                    >
                      {item.icon}
                    </div>
                    <div>
                      <p
                        className="text-[10px] font-medium uppercase tracking-wider"
                        style={{ color: "var(--ult-text-muted)" }}
                      >
                        {item.title}
                      </p>
                      <p
                        className="text-sm font-medium"
                        style={{ color: "var(--ult-text-primary)" }}
                      >
                        {item.value}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* ===== SUPPORT HOURS ===== */}
            <div
              className="rounded-3xl p-6 sm:p-8 text-center"
              style={{
                backgroundColor: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
              }}
            >
              <Clock className="h-8 w-8 mx-auto mb-2" style={{ color: "#3b82f6" }} />
              <p className="text-sm font-medium" style={{ color: "var(--ult-text-primary)" }}>
                ساعات کاری پشتیبانی
              </p>
              <p className="text-xs" style={{ color: "var(--ult-text-muted)" }}>
                شنبه تا پنجشنبه: ۹ صبح تا ۹ شب
              </p>
              <p className="text-xs" style={{ color: "var(--ult-text-muted)" }}>
                جمعه: ۱۰ صبح تا ۶ شب
              </p>
            </div>
          </motion.div>
        </div>

        {/* ===== FAQ SECTION ===== */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-10 sm:mt-14 lg:mt-16"
        >
          <div
            className="rounded-3xl p-6 sm:p-8 lg:p-10"
            style={{
              backgroundColor: "rgba(255,255,255,0.06)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
            }}
          >
            <div className="flex items-center gap-3 mb-6">
              <HelpCircle className="h-6 w-6" style={{ color: "#a855f7" }} />
              <h2
                className="text-lg sm:text-xl font-bold"
                style={{ color: "var(--ult-text-primary)" }}
              >
                سوالات متداول
              </h2>
            </div>

            <div className="space-y-3">
              {faqItems.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.1 * Number(item.id) }}
                >
                  <button
                    onClick={() => toggleFaq(item.id)}
                    className="w-full text-right p-4 rounded-2xl transition-all flex items-center justify-between gap-4"
                    style={{
                      backgroundColor: openFaqId === item.id
                        ? "rgba(255,255,255,0.08)"
                        : "rgba(255,255,255,0.04)",
                      border: `1px solid ${
                        openFaqId === item.id
                          ? "rgba(168,85,247,0.3)"
                          : "rgba(255,255,255,0.06)"
                      }`,
                    }}
                  >
                    <span
                      className="text-sm sm:text-base font-medium"
                      style={{ color: "var(--ult-text-primary)" }}
                    >
                      {item.question}
                    </span>
                    <motion.span
                      animate={{
                        rotate: openFaqId === item.id ? 180 : 0,
                      }}
                      transition={{ duration: 0.3 }}
                      style={{ color: "var(--ult-text-muted)" }}
                    >
                      <ChevronDown className="h-5 w-5" />
                    </motion.span>
                  </button>

                  <AnimatePresence>
                    {openFaqId === item.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div
                          className="p-4 rounded-2xl mt-1 mr-4"
                          style={{
                            backgroundColor: "rgba(255,255,255,0.03)",
                            borderLeft: "2px solid rgba(168,85,247,0.3)",
                          }}
                        >
                          <p
                            className="text-sm leading-relaxed"
                            style={{ color: "var(--ult-text-secondary)" }}
                          >
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}