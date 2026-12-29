import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headset,
  MapPin,
  Phone,
  Send,
  Sparkles,
  ShieldCheck,
  MessageCircle,
  MessageCircleHeart,
  Camera,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { normalizeDigits } from "@/lib/digits";
import { getFooter } from "@/services/footer.api";

interface ContactForm {
  name: string;
  phone: string;
  subject: string;
  message: string;
}

const initialForm: ContactForm = {
  name: "",
  phone: "",
  subject: "",
  message: "",
};

const workingHours = [
  ["شنبه تا چهارشنبه", "۹:۰۰ تا ۱۸:۰۰"],
  ["پنجشنبه", "۹:۰۰ تا ۱۴:۰۰"],
  ["جمعه و تعطیلات", "تعطیل"],
];

function normalizeSocialUrl(handle: string | null, baseUrl: string): string | null {
  const value = handle?.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  const clean = value.replace(/^@+/, "").replace(/^\/+/, "");
  if (!clean) return null;
  return `${baseUrl}${clean}`;
}

export default function ContactUs() {
  const [form, setForm] = useState<ContactForm>(initialForm);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const footerQuery = useQuery({
    queryKey: ["footer"],
    queryFn: getFooter,
    staleTime: 1000 * 60 * 30,
  });
  const footer = footerQuery.data;

  const contactMethods = [
    footer?.Phone1 && {
      icon: Phone,
      title: "تماس تلفنی",
      value: footer.Phone1,
      description: "پاسخگویی در ساعات کاری فروشگاه",
      href: `tel:${footer.Phone1}`,
      ltr: true,
    },
    footer?.Phone2 && {
      icon: Phone,
      title: "شماره تماس دوم",
      value: footer.Phone2,
      description: "پشتیبانی و پیگیری سفارش‌ها",
      href: `tel:${footer.Phone2}`,
      ltr: true,
    },
    footer?.Address && {
      icon: MapPin,
      title: "آدرس فروشگاه",
      value: footer.Address,
      description: "مشتاق دیدار شما هستیم",
      href: undefined,
      ltr: false,
    },
  ].filter(Boolean) as Array<{
    icon: typeof Phone;
    title: string;
    value: string;
    description: string;
    href?: string;
    ltr: boolean;
  }>;

  const socialLinks = [
    {
      title: "اینستاگرام",
      icon: Camera,
      url: normalizeSocialUrl(footer?.InstagramHandle ?? null, "https://instagram.com/"),
    },
    {
      title: "تلگرام",
      icon: Send,
      url: normalizeSocialUrl(footer?.TelegramHandle ?? null, "https://t.me/"),
    },
    {
      title: "واتساپ",
      icon: MessageCircle,
      url: normalizeSocialUrl(footer?.WhatsAppHandle ?? null, "https://wa.me/"),
    },
    {
      title: "ایتا",
      icon: MessageCircle,
      url: normalizeSocialUrl(footer?.EtaHandle ?? null, "https://eitaa.com/"),
    },
    {
      title: "روبیکا",
      icon: MessageCircleHeart,
      url: normalizeSocialUrl(footer?.Rubikahandle ?? null, "https://rubika.ir/"),
    },
  ].filter((item) => item.url);

  const primaryPhone = footer?.Phone1;

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name } = event.target;
    const value =
      name === "phone"
        ? normalizeDigits(event.target.value).replace(/\D/g, "").slice(0, 11)
        : event.target.value;

    setForm((previous) => ({ ...previous, [name]: value }));
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (form.name.trim().length < 3) {
      setFormError("لطفاً نام و نام خانوادگی خود را کامل وارد کنید.");
      return;
    }
    if (!/^09\d{9}$/.test(form.phone)) {
      setFormError("شماره موبایل معتبر وارد کنید؛ مثال: ۰۹۱۲۱۲۳۴۵۶۷");
      return;
    }
    if (form.message.trim().length < 5) {
      setFormError("متن پیام باید حداقل ۵ کاراکتر باشد.");
      return;
    }

    setIsLoading(true);
    try {
      // TODO: اتصال به API ارسال پیام تماس با ما
      setIsSubmitted(true);
      setForm(initialForm);
    } catch {
      setFormError("ارسال پیام با خطا مواجه شد. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section dir="rtl" className="pb-4">
      {/* هدر */}
      <div className="relative mb-6 overflow-hidden rounded-[1.8rem] border border-primary/10 bg-gradient-to-bl from-[#0b1f7a] via-[#153fc9] to-[#2e6bff] p-5 text-white shadow-float sm:p-8">
        <div className="pointer-events-none absolute -left-14 -top-20 size-60 rounded-full border-[32px] border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-28 right-10 size-72 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-[0.15]" />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-50 backdrop-blur">
            <Headset className="size-3.5" />
            ارتباط با آدینامارکت
          </span>
          <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-4xl">
            همیشه در کنار شما هستیم
          </h1>
          <p className="mt-3 max-w-xl text-xs leading-7 text-blue-50/85 sm:text-sm">
            سؤال، پیشنهاد یا درخواست پیگیری دارید؟ از راه‌های زیر با ما در ارتباط
            باشید یا فرم تماس را تکمیل کنید؛ در اولین فرصت پاسخگوی شما هستیم.
          </p>
        </div>
      </div>

      {/* راه‌های ارتباطی */}
      {contactMethods.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {contactMethods.map((item) => {
            const Icon = item.icon;
            const content = (
              <Card className="h-full rounded-2xl border-border/70 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-card">
                <CardContent className="flex items-start gap-3.5 p-4 sm:p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-extrabold text-foreground">{item.title}</h2>
                    <p
                      className={`mt-1.5 text-sm font-bold leading-6 text-primary ${
                        item.ltr ? "tracking-wide" : "line-clamp-2"
                      }`}
                      dir={item.ltr ? "ltr" : undefined}
                    >
                      {item.value}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );

            return item.href ? (
              <a key={item.title} href={item.href} className="block">
                {content}
              </a>
            ) : (
              <div key={item.title}>{content}</div>
            );
          })}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* فرم */}
        <Card className="rounded-[1.8rem] border-border/70 shadow-card lg:col-span-7">
          <CardContent className="p-5 sm:p-7">
            {isSubmitted ? (
              <div
                role="status"
                className="flex flex-col items-center rounded-3xl border border-emerald-200 bg-emerald-50/60 px-5 py-12 text-center"
              >
                <span className="animate-pop flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
                  <CheckCircle2 className="size-8" />
                </span>
                <h3 className="mt-5 text-lg font-black text-foreground">پیام شما ثبت شد</h3>
                <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
                  از ارتباط شما سپاسگزاریم؛ کارشناسان ما در اولین فرصت با شما تماس
                  می‌گیرند.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-5 rounded-2xl bg-card"
                  onClick={() => setIsSubmitted(false)}
                >
                  ارسال پیام جدید
                </Button>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                    <Send className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-black text-foreground">با ما در ارتباط باشید</h2>
                    <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                      اطلاعات خود را وارد کنید تا کارشناسان ما در اولین فرصت با شما
                      تماس بگیرند.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="contact-name">
                        نام و نام خانوادگی <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="contact-name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        maxLength={100}
                        placeholder="نام خود را وارد کنید"
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-phone">
                        شماره موبایل <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        dir="ltr"
                        value={form.phone}
                        onChange={handleChange}
                        required
                        maxLength={11}
                        placeholder="09123456789"
                        className="h-11 text-left"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-subject">موضوع پیام</Label>
                    <Input
                      id="contact-subject"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      maxLength={150}
                      placeholder="موضوع درخواست شما"
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-message">
                      متن پیام <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="contact-message"
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      required
                      minLength={5}
                      maxLength={2000}
                      rows={5}
                      placeholder="پیام خود را اینجا بنویسید..."
                      className="min-h-32 resize-none leading-7"
                    />
                    <div className="text-left text-[11px] text-muted-foreground">
                      {form.message.length.toLocaleString("fa-IR")} / ۲۰۰۰
                    </div>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      aria-live="polite"
                      className="rounded-2xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-xs leading-6 text-destructive"
                    >
                      {formError}
                    </p>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isLoading}
                    className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20 sm:w-auto sm:px-8"
                  >
                    {isLoading ? "در حال ارسال..." : "ارسال پیام"}
                    <Send className="ms-2 size-4" />
                  </Button>
                </form>
              </>
            )}
          </CardContent>
        </Card>

        {/* ستون کناری */}
        <div className="space-y-4 lg:col-span-5">
          <div className="brand-gradient relative overflow-hidden rounded-[1.8rem] p-6 text-primary-foreground shadow-float sm:p-7">
            <div className="pointer-events-none absolute -left-12 -top-12 size-40 rounded-full border-[24px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-16 right-10 size-44 rounded-full bg-sky-400/20 blur-3xl" />

            <div className="relative">
              <span className="flex size-13 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20 backdrop-blur">
                <Headset className="size-6" />
              </span>

              <h2 className="mt-5 text-xl font-black">نیاز به راهنمایی دارید؟</h2>
              <p className="mt-3 text-sm leading-8 text-blue-50/80">
                برای مشاوره خرید، پیگیری سفارش یا دریافت اطلاعات بیشتر درباره
                محصولات، با کارشناسان فروشگاه تماس بگیرید.
              </p>

              {primaryPhone ? (
                <a
                  href={`tel:${primaryPhone}`}
                  className="mt-6 flex items-center justify-between rounded-2xl bg-white/15 px-4 py-3.5 backdrop-blur transition hover:bg-white/25"
                >
                  <span className="flex items-center gap-2 text-sm font-extrabold">
                    <Phone className="size-4" />
                    <span dir="ltr">{primaryPhone}</span>
                  </span>
                  <ArrowLeft className="size-5" />
                </a>
              ) : (
                <div className="mt-6 flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-3.5 text-xs font-semibold text-blue-50 backdrop-blur">
                  <Sparkles className="size-4 text-amber-300" />
                  پاسخگویی از طریق فرم تماس
                </div>
              )}
            </div>
          </div>

          <Card className="rounded-[1.8rem] border-border/70 shadow-card">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <Clock className="size-5" />
                </span>
                <h2 className="text-sm font-extrabold text-foreground">ساعات پاسخگویی</h2>
              </div>

              <div className="mt-5 space-y-3.5">
                {workingHours.map(([day, time]) => (
                  <div key={day} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{day}</span>
                    <span
                      className={
                        time === "تعطیل"
                          ? "rounded-full bg-rose-50 px-2.5 py-1 font-bold text-rose-600"
                          : "font-bold text-foreground"
                      }
                    >
                      {time}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {socialLinks.length > 0 && (
            <Card className="rounded-[1.8rem] border-border/70 shadow-card">
              <CardContent className="p-5 sm:p-6">
                <h2 className="text-sm font-extrabold text-foreground">
                  ما را در شبکه‌های اجتماعی دنبال کنید
                </h2>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {socialLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.title}
                        href={item.url!}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.title}
                        title={item.title}
                        className="flex size-11 items-center justify-center rounded-2xl border border-border bg-background text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-white"
                      >
                        <Icon className="size-[18px]" />
                      </a>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-4 text-[11px] leading-6 text-emerald-800">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            اطلاعات تماس شما نزد ما محفوظ است و فقط برای پاسخ به درخواست شما استفاده
            می‌شود.
          </div>
        </div>
      </div>
    </section>
  );
}
