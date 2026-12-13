import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headset,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { normalizeDigits } from "@/lib/digits";

interface ContactForm {
  name: string;
  phone: string;
  subject: string;
  message: string;
}

const contactMethods = [
  {
    icon: Phone,
    title: "تماس تلفنی",
    value: "۰۲۱-۱۲۳۴۵۶۷۸",
    description: "پاسخگویی در ساعات کاری",
    href: "tel:02112345678",
  },
  {
    icon: Mail,
    title: "ایمیل",
    value: "info@example.com",
    description: "ارتباط از طریق ایمیل",
    href: "mailto:info@example.com",
  },
  {
    icon: MapPin,
    title: "آدرس فروشگاه",
    value: "آدرس فروشگاه شما",
    description: "مشتاق دیدار شما هستیم",
    href: undefined,
  },
];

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

export default function ContactUs() {
  const [form, setForm] = useState<ContactForm>(initialForm);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name } = event.target;
    const value =
      name === "phone"
        ? normalizeDigits(event.target.value).slice(0, 11)
        : event.target.value;

    setForm((previous) => ({ ...previous, [name]: value }));
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!/^09\d{9}$/.test(form.phone)) {
      setFormError("شماره موبایل معتبر وارد کنید؛ مثال: ۰۹۱۲۱۲۳۴۵۶۷");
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
    <section dir="rtl" className="mx-auto w-full max-w-[1200px] px-3 py-7 sm:px-5 sm:py-10 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold text-primary">ارتباط با آدینامارکت</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          تماس با ما
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          سؤال، پیشنهاد یا درخواست پیگیری دارید؟ از راه‌های زیر با ما در ارتباط
          باشید یا فرم تماس را تکمیل کنید.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {contactMethods.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.title}
              className="transition-transform duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <CardContent className="flex items-start gap-4 p-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                  <Icon className="size-5" />
                </span>

                <div className="min-w-0">
                  <h2 className="font-bold text-foreground">{item.title}</h2>

                  {item.href ? (
                    <a
                      href={item.href}
                      className="mt-2 block truncate text-sm font-bold text-primary hover:underline"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-2 text-sm font-bold text-foreground">
                      {item.value}
                    </p>
                  )}

                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardContent className="p-5 sm:p-7">
            <div className="mb-6">
              <p className="text-sm font-semibold text-primary">
                ارسال درخواست
              </p>
              <h2 className="mt-2 text-xl font-extrabold text-foreground">
                با ما در ارتباط باشید
              </h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                اطلاعات خود را وارد کنید تا کارشناسان ما در اولین فرصت با شما
                تماس بگیرند.
              </p>
            </div>

            {isSubmitted ? (
              <div
                role="status"
                className="rounded-2xl border border-primary/15 bg-accent px-5 py-10 text-center"
              >
                <CheckCircle2 className="mx-auto size-12 text-primary" />
                <h3 className="mt-4 text-lg font-extrabold text-foreground">
                  پیام شما ثبت شد
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  از ارتباط شما سپاسگزاریم؛ به‌زودی با شما تماس می‌گیریم.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-5"
                  onClick={() => setIsSubmitted(false)}
                >
                  ارسال پیام جدید
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name">
                      نام و نام خانوادگی
                      <span className="text-destructive">*</span>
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
                      شماره موبایل
                      <span className="text-destructive">*</span>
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
                    متن پیام
                    <span className="text-destructive">*</span>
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
                  <div className="text-left text-xs text-muted-foreground">
                    {form.message.length} / 2000
                  </div>
                </div>

                {formError && (
                  <p
                    role="alert"
                    aria-live="polite"
                    className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm leading-6 text-destructive"
                  >
                    {formError}
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  disabled={isLoading}
                  className="w-full sm:w-auto"
                >
                  {isLoading ? "در حال ارسال..." : "ارسال پیام"}
                  <Send className="ms-2 size-4" />
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5 lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl bg-primary p-7 text-primary-foreground sm:p-8">
            <div
              aria-hidden="true"
              className="absolute -left-12 -top-12 size-40 rounded-full bg-white/10"
            />

            <div className="relative">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-white/15">
                <Headset className="size-7" />
              </span>

              <h2 className="mt-6 text-xl font-extrabold">
                نیاز به راهنمایی دارید؟
              </h2>

              <p className="mt-4 text-sm leading-8 text-primary-foreground/75">
                برای مشاوره خرید، پیگیری سفارش یا دریافت اطلاعات بیشتر درباره
                محصولات، با کارشناسان فروشگاه تماس بگیرید.
              </p>

              <a
                href="tel:02112345678"
                className="mt-7 flex items-center justify-between rounded-xl bg-white/15 px-5 py-4 transition hover:bg-white/25"
              >
                <span className="text-sm font-bold">تماس با پشتیبانی</span>
                <ArrowLeft className="size-5" />
              </a>
            </div>
          </div>

          <Card>
            <CardContent className="p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                  <Clock className="size-5" />
                </span>
                <h2 className="font-extrabold text-foreground">
                  ساعات پاسخگویی
                </h2>
              </div>

              <div className="mt-6 space-y-4">
                {workingHours.map(([day, time]) => (
                  <div
                    key={day}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground">{day}</span>
                    <span
                      className={
                        time === "تعطیل"
                          ? "font-bold text-destructive"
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

          <Card>
            <CardContent className="p-6 sm:p-7">
              <h2 className="font-extrabold text-foreground">
                ما را در شبکه‌های اجتماعی دنبال کنید
              </h2>

              <div className="mt-5 flex gap-3">
                <a
                  href="https://instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="اینستاگرام"
                  className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground transition hover:bg-accent hover:text-primary"
                >
                  <Send className="size-5" />
                </a>

                <a
                  href="mailto:info@example.com"
                  aria-label="ایمیل"
                  className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground transition hover:bg-accent hover:text-primary"
                >
                  <Mail className="size-5" />
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
