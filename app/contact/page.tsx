'use client';

import { motion } from "framer-motion";
import { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, AlertCircle } from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch {
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const infoItems = [
    {
      icon: <MapPin className="h-5 w-5" />,
      title: "آدرس",
      content: "تهران، خیابان ولیعصر، پلاک ۱۲۳",
      color: "#f43f5e",
    },
    {
      icon: <Phone className="h-5 w-5" />,
      title: "تلفن",
      content: "۰۲۱-۱۲۳۴-۵۶۷۸",
      color: "#3b82f6",
    },
    {
      icon: <Mail className="h-5 w-5" />,
      title: "ایمیل",
      content: "info@shop.com",
      color: "#22c55e",
    },
    {
      icon: <Clock className="h-5 w-5" />,
      title: "ساعات کاری",
      content: "شنبه تا چهارشنبه ۹-۱۸",
      color: "#a855f7",
    },
  ];

  return (
    <div className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      {/* ===== BACKGROUND OVERLAY (کمتر شفاف) ===== */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundColor: "#0a0a0f",
          opacity: 0.6,
        }}
      />

      {/* ===== DECORATIVE BLOBS (پررنگ‌تر) ===== */}
      <div
        className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-40 blur-3xl"
        style={{ backgroundColor: "#f43f5e" }}
      />
      <div
        className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-30 blur-3xl"
        style={{ backgroundColor: "#3b82f6" }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: "#8b5cf6" }}
      />
      <div
        className="absolute top-20 right-20 w-40 h-40 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: "#22c55e" }}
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
              backgroundColor: "rgba(244,63,94,0.2)",
              color: "#f43f5e",
              border: "1px solid rgba(244,63,94,0.2)",
            }}
          >
            ارتباط با ما
          </span>
          <h1
            className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mt-2"
            style={{ color: "var(--ult-text-primary)" }}
          >
            تماس با ما
          </h1>
          <p
            className="mt-3 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed"
            style={{ color: "var(--ult-text-secondary)" }}
          >
            سوالات، نظرات یا پیشنهادات خود را با ما در میان بگذارید. تیم پشتیبانی ما در اسرع وقت پاسخگوی شما خواهد بود.
          </p>
        </motion.div>

        {/* ===== MAIN CONTENT ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
          {/* ===== LEFT - CONTACT INFO (گلس‌مورفیسم پررنگ) ===== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1 }}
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
              <h2
                className="text-lg sm:text-xl font-bold mb-4 sm:mb-6"
                style={{ color: "var(--ult-text-primary)" }}
              >
                اطلاعات تماس
              </h2>

              <div className="space-y-4 sm:space-y-5">
                {infoItems.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 + idx * 0.1 }}
                    className="flex items-start gap-3 sm:gap-4 p-3 rounded-2xl transition-all hover:bg-white/5"
                  >
                    <div
                      className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: `${item.color}30`,
                        color: item.color,
                        border: `1px solid ${item.color}20`,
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
                        className="text-sm sm:text-base font-medium"
                        style={{ color: "var(--ult-text-primary)" }}
                      >
                        {item.content}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* ===== TRUST BADGE (گلس‌مورفیسم) ===== */}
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
              <div className="flex justify-center gap-6">
                <div>
                  <p className="text-xl font-bold" style={{ color: "#f43f5e" }}>
                    ۲۴
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--ult-text-muted)" }}>
                    ساعت پاسخگویی
                  </p>
                </div>
                <div className="w-px bg-white/10" />
                <div>
                  <p className="text-xl font-bold" style={{ color: "#22c55e" }}>
                    ۱۰۰٪
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--ult-text-muted)" }}>
                    رضایت مشتری
                  </p>
                </div>
                <div className="w-px bg-white/10" />
                <div>
                  <p className="text-xl font-bold" style={{ color: "#3b82f6" }}>
                    ۵⭐
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--ult-text-muted)" }}>
                    امتیاز
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ===== RIGHT - FORM (گلس‌مورفیسم پررنگ) ===== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.2 }}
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
              <h2
                className="text-lg sm:text-xl font-bold mb-4 sm:mb-6"
                style={{ color: "var(--ult-text-primary)" }}
              >
                ارسال پیام
              </h2>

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

                {/* ===== SUBJECT ===== */}
                <div>
                  <label
                    htmlFor="subject"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--ult-text-secondary)" }}
                  >
                    موضوع
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all appearance-none focus:ring-2 focus:ring-primary/50"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "var(--ult-text-primary)",
                    }}
                  >
                    <option value="">انتخاب موضوع</option>
                    <option value="پشتیبانی">پشتیبانی</option>
                    <option value="خرید">راهنمایی خرید</option>
                    <option value="پیشنهاد">پیشنهاد و انتقاد</option>
                    <option value="همکاری">همکاری</option>
                    <option value="سایر">سایر</option>
                  </select>
                </div>

                {/* ===== MESSAGE ===== */}
                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: "var(--ult-text-secondary)" }}
                  >
                    پیام
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="w-full rounded-2xl px-4 py-3 text-sm outline-none transition-all resize-y min-h-[120px] focus:ring-2 focus:ring-primary/50"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "var(--ult-text-primary)",
                    }}
                    placeholder="پیام خود را بنویسید..."
                  />
                </div>

                {/* ===== SUBMIT BUTTON ===== */}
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
                        ارسال پیام
                      </>
                    )}
                  </button>

                  {isSuccess && (
                    <p className="text-sm font-medium" style={{ color: "#22c55e" }}>
                      پیام شما با موفقیت ارسال شد.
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
        </div>

        {/* ===== MAP ===== */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10 sm:mt-14 lg:mt-16"
        >
          <div
            className="rounded-3xl overflow-hidden"
            style={{
              backgroundColor: "rgba(255,255,255,0.06)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
              padding: "4px",
            }}
          >
            <div className="rounded-2xl overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2591.234567890123!2d51.3890!3d35.6892!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3f8e0f1234567891%3A0x1234567890abcdef!2sTehran%2C%20Iran!5e0!3m2!1sen!2s!4v1234567890123"
                width="100%"
                height="300"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="موقعیت فروشگاه"
                className="w-full"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}