import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  FileText,
  HelpCircle,
  Info,
  MessageCircleQuestion,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  Wallet,
  Headset,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getFooter } from "@/services/footer.api";

type InfoPageKind = "about" | "faq" | "articles";

const pageMeta: Record<
  InfoPageKind,
  { title: string; description: string; icon: typeof Info; eyebrow: string }
> = {
  about: {
    title: "درباره ما",
    description: "آشنایی با فروشگاه و خدمات ما",
    icon: Info,
    eyebrow: "آشنایی با آدینامارکت",
  },
  faq: {
    title: "سؤالات متداول",
    description: "پاسخ پرسش‌های پرتکرار مشتریان",
    icon: HelpCircle,
    eyebrow: "راهنمای مشتریان",
  },
  articles: {
    title: "مقالات",
    description: "مطالب و راهنمای خرید",
    icon: FileText,
    eyebrow: "مجله آدینامارکت",
  },
};

const faqItems = [
  {
    question: "چگونه در آدینامارکت ثبت‌نام کنم؟",
    answer:
      "کافی است شماره موبایل خود را در صفحه ورود وارد کنید. کد تأیید برای شما پیامک می‌شود و پس از وارد کردن آن، حساب کاربری شما به‌صورت خودکار ساخته می‌شود.",
    icon: Sparkles,
  },
  {
    question: "هزینه ارسال سفارش چگونه محاسبه می‌شود؟",
    answer:
      "پس از ثبت سفارش، شعبه و شهر شما بررسی می‌شود و هزینه ارسال توسط فروشگاه تعیین و برای تأیید شما نمایش داده می‌شود. پس از تأیید شما، سفارش وارد مرحله پرداخت می‌شود.",
    icon: Truck,
  },
  {
    question: "چه روش‌های پرداختی پشتیبانی می‌شود؟",
    answer:
      "روش‌های فعال فروشگاه در صفحه تسویه‌حساب نمایش داده می‌شوند. برای پرداخت کارت‌به‌کارت، پس از واریز مبلغ به حساب معرفی‌شده، اطلاعات رسید را در صفحه سفارش ثبت کنید تا توسط مدیر بررسی و تأیید شود. پرداخت در محل نیز بسته به تنظیمات فروشگاه قابل انتخاب است.",
    icon: Wallet,
  },
  {
    question: "چطور سفارش خود را پیگیری کنم؟",
    answer:
      "از بخش «سفارش‌های من» در حساب کاربری می‌توانید وضعیت پرداخت، مرحله آماده‌سازی و ارسال سفارش را مشاهده کنید. جزئیات کامل هر سفارش شامل اقلام، خلاصه مالی و درخواست‌های پشتیبانی در صفحه همان سفارش در دسترس است.",
    icon: ShieldCheck,
  },
  {
    question: "درخواست لغو سفارش را چگونه ثبت کنم؟",
    answer:
      "در صفحه جزئیات سفارش، بخش «پشتیبانی و درخواست لغو» را باز کنید و دکمه «درخواست لغو سفارش» را بزنید. درخواست شما برای بررسی به مدیریت ارسال می‌شود و نتیجه آن در همان بخش قابل پیگیری است.",
    icon: MessageCircleQuestion,
  },
];

export function InfoPage({ kind }: { kind: InfoPageKind }) {
  const meta = pageMeta[kind];
  const Icon = meta.icon;
  const footerQuery = useQuery({
    queryKey: ["footer"],
    queryFn: getFooter,
    staleTime: 1000 * 60 * 30,
  });

  const footer = footerQuery.data;

  return (
    <section dir="rtl" className="pb-4">
      {/* هدر */}
      <div className="relative mb-6 overflow-hidden rounded-[1.8rem] border border-primary/10 bg-gradient-to-bl from-[#0b1f7a] via-[#153fc9] to-[#2e6bff] p-5 text-white shadow-float sm:p-8">
        <div className="pointer-events-none absolute -left-14 -top-20 size-60 rounded-full border-[32px] border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-28 right-10 size-72 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-[0.15]" />

        <div className="relative flex items-start gap-4 sm:items-center">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20 backdrop-blur sm:size-16">
            <Icon className="size-7 sm:size-8" />
          </span>
          <div>
            <span className="text-[11px] font-semibold text-blue-100/85">{meta.eyebrow}</span>
            <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-4xl">{meta.title}</h1>
            <p className="mt-2 text-xs leading-7 text-blue-50/85 sm:text-sm">{meta.description}</p>
          </div>
        </div>
      </div>

      {kind === "about" && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="surface-card rounded-[1.8rem] p-5 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                <BookOpen className="size-5" />
              </span>
              <h2 className="text-lg font-black text-foreground">داستان آدینامارکت</h2>
            </div>

            {footerQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ) : footer?.AboutText ? (
              <p className="whitespace-pre-line text-sm leading-9 text-foreground/80">
                {footer.AboutText}
              </p>
            ) : (
              <p className="rounded-2xl border border-dashed border-border bg-muted/20 p-5 text-sm leading-8 text-muted-foreground">
                توضیحات «درباره ما» هنوز توسط مدیر فروشگاه ثبت نشده است. برای آشنایی
                بیشتر می‌توانید با پشتیبانی فروشگاه تماس بگیرید.
              </p>
            )}

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: "ضمانت اصالت", text: "کالاهای اصل و باکیفیت" },
                { icon: Truck, title: "ارسال مطمئن", text: "به سراسر کشور" },
                { icon: Headset, title: "پشتیبانی واقعی", text: "همراه شما در خرید" },
              ].map(({ icon: FeatureIcon, title, text }) => (
                <div key={title} className="rounded-2xl border border-border/70 bg-background/50 p-4">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/[0.08] text-primary">
                    <FeatureIcon className="size-[18px]" />
                  </span>
                  <p className="mt-3 text-xs font-extrabold text-foreground">{title}</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-border/70 pt-5">
              <Link
                to="/products"
                className="inline-flex h-11 items-center gap-2 rounded-2xl bg-primary px-5 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90"
              >
                مشاهده محصولات
                <ArrowLeft className="size-4" />
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="h-11 rounded-2xl text-xs font-bold">
                  <Phone className="me-2 size-4" />
                  تماس با ما
                </Button>
              </Link>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="brand-gradient relative overflow-hidden rounded-[1.8rem] p-6 text-white shadow-float">
              <div className="pointer-events-none absolute -left-10 -top-12 size-36 rounded-full border-[22px] border-white/10" />
              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <Sparkles className="size-6" />
              </span>
              <h2 className="relative mt-4 text-lg font-black">خرید آسان، مطمئن و سریع</h2>
              <p className="relative mt-2 text-xs leading-7 text-blue-50/80">
                از میان دسته‌بندی‌های متنوع فروشگاه انتخاب کنید و سفارش خود را با
                خیال راحت پیگیری کنید.
              </p>
              <Link
                to="/categories"
                className="relative mt-5 inline-flex h-10 items-center gap-2 rounded-2xl bg-white px-4 text-xs font-extrabold text-primary transition hover:-translate-y-0.5"
              >
                مشاهده دسته‌بندی‌ها
                <ArrowLeft className="size-4" />
              </Link>
            </div>

            {footer?.Phone1 && (
              <a
                href={`tel:${footer.Phone1}`}
                className="surface-card flex items-center gap-3 rounded-2xl p-4 transition hover:border-primary/25"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <Phone className="size-5" />
                </span>
                <div>
                  <p className="text-[11px] text-muted-foreground">تماس با پشتیبانی</p>
                  <p className="mt-0.5 text-sm font-extrabold text-foreground" dir="ltr">
                    {footer.Phone1}
                  </p>
                </div>
              </a>
            )}
          </aside>
        </div>
      )}

      {kind === "faq" && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-3">
            {faqItems.map((item, index) => {
              const ItemIcon = item.icon;
              return (
                <details
                  key={item.question}
                  className="group surface-card overflow-hidden rounded-2xl transition-all open:border-primary/20 open:shadow-card"
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 p-4 pr-4 text-right sm:p-5 [&::-webkit-details-marker]:hidden">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary transition-colors group-open:bg-primary group-open:text-primary-foreground">
                      <ItemIcon className="size-[18px]" />
                    </span>
                    <span className="flex-1 text-xs font-extrabold leading-6 text-foreground sm:text-sm">
                      {item.question}
                    </span>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-transform duration-300 group-open:rotate-180 group-open:bg-primary/10 group-open:text-primary">
                      <ChevronDown className="size-4" />
                    </span>
                  </summary>
                  <div className="px-4 pb-4 pr-[4.25rem] text-xs leading-8 text-muted-foreground sm:px-5 sm:pb-5 sm:pr-[4.75rem] sm:text-sm">
                    {item.answer}
                  </div>
                </details>
              );
            })}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="brand-gradient relative overflow-hidden rounded-[1.8rem] p-6 text-white shadow-float">
              <div className="pointer-events-none absolute -left-10 -top-12 size-36 rounded-full border-[22px] border-white/10" />
              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <Headset className="size-6" />
              </span>
              <h2 className="relative mt-4 text-lg font-black">پاسخ سؤالتان را پیدا نکردید؟</h2>
              <p className="relative mt-2 text-xs leading-7 text-blue-50/80">
                کارشناسان ما آماده پاسخگویی به سؤال‌ها و درخواست‌های شما هستند.
              </p>
              <Link
                to="/contact"
                className="relative mt-5 inline-flex h-10 items-center gap-2 rounded-2xl bg-white px-4 text-xs font-extrabold text-primary transition hover:-translate-y-0.5"
              >
                ارتباط با پشتیبانی
                <ArrowLeft className="size-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      {kind === "articles" && (
        <div className="surface-card flex flex-col items-center rounded-[1.8rem] px-6 py-16 text-center">
          <span className="flex size-18 items-center justify-center rounded-3xl bg-primary/[0.07] p-4 text-primary">
            <FileText className="size-9" />
          </span>
          <h2 className="mt-5 text-lg font-black text-foreground">
            مطالب آموزشی به‌زودی منتشر می‌شود
          </h2>
          <p className="mt-2 max-w-md text-sm leading-8 text-muted-foreground">
            در حال آماده‌سازی مقالات و راهنمای خرید برای شما هستیم. تا آن زمان
            می‌توانید از سؤالات متداول یا پشتیبانی فروشگاه استفاده کنید.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/faq"
              className="inline-flex h-11 items-center gap-2 rounded-2xl bg-primary px-5 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90"
            >
              <HelpCircle className="size-4" />
              سؤالات متداول
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-border bg-card px-5 text-xs font-bold text-foreground transition hover:border-primary/30 hover:text-primary"
            >
              <Phone className="size-4" />
              تماس با ما
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
