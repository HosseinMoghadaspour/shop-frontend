import { getFooter } from "@/services/footer.api";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  MessageCircleHeart,
  Send,
  MessageCircle,
  MapPin,
  Phone,
  ArrowLeft,
  ShieldCheck,
  Camera,
  Headphones,
  Sparkles,
  Truck,
  BadgeCheck,
} from "lucide-react";

import { getApiAssetUrl } from "@/lib/api-url";

function normalizeSocialUrl(handle: string | null, baseUrl: string): string | null {
  const value = handle?.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;

  const clean = value.replace(/^@+/, "").replace(/^\/+/, "");
  if (!clean) return null;

  return `${baseUrl}${clean}`;
}

function isExternalUrl(value: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(value.trim());
}

export function Footer() {
  const footerQuery = useQuery({
    queryKey: ["footer"],
    queryFn: getFooter,
    staleTime: 1000 * 60 * 30,
  });

  const footer = footerQuery.data;

  if (footerQuery.isLoading) {
    return (
      <footer className="mt-16 border-t border-border/70 bg-card">
        <div className="store-container py-16">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="shimmer h-44 rounded-3xl" />
            ))}
          </div>
        </div>
      </footer>
    );
  }

  if (footerQuery.isError) {
    return (
      <footer className="mt-16 border-t border-border/70 bg-card">
        <div className="store-container flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
          <span>اطلاعات فوتر در دسترس نیست.</span>
          <button
            type="button"
            onClick={() => void footerQuery.refetch()}
            className="font-bold text-primary hover:underline"
          >
            تلاش دوباره
          </button>
        </div>
      </footer>
    );
  }

  if (!footer) return null;

  const socialLinks = [
    {
      title: "اینستاگرام",
      handle: footer.InstagramHandle,
      icon: Camera,
      url: normalizeSocialUrl(footer.InstagramHandle, "https://instagram.com/"),
    },
    {
      title: "تلگرام",
      handle: footer.TelegramHandle,
      icon: Send,
      url: normalizeSocialUrl(footer.TelegramHandle, "https://t.me/"),
    },
    {
      title: "واتساپ",
      handle: footer.WhatsAppHandle,
      icon: MessageCircle,
      url: normalizeSocialUrl(footer.WhatsAppHandle, "https://wa.me/"),
    },
    {
      title: "ایتا",
      handle: footer.EtaHandle,
      icon: Send,
      url: normalizeSocialUrl(footer.EtaHandle, "https://eitaa.com/"),
    },
    {
      title: "روبیکا",
      handle: footer.Rubikahandle,
      icon: MessageCircleHeart,
      url: normalizeSocialUrl(footer.Rubikahandle, "https://rubika.ir/"),
    },
  ].filter((item) => item.url);

  const logoUrl = footer.LogoImageUrl ? getApiAssetUrl(footer.LogoImageUrl) : null;
  const enamadUrl = footer.EnamadImageUrl ? getApiAssetUrl(footer.EnamadImageUrl) : null;
  const samandehiUrl = footer.SamandehiUrl ? getApiAssetUrl(footer.SamandehiUrl) : null;
  const reziUrl = footer.ReziImageUrl ? getApiAssetUrl(footer.ReziImageUrl) : null;

  const quickLinks = [
    { title: "صفحه اصلی", to: "/" },
    { title: "همه محصولات", to: "/products" },
    { title: "دسته‌بندی‌ها", to: "/categories" },
    { title: "پیگیری سفارش", to: "/orders" },
    { title: "سبد خرید", to: "/cart" },
    { title: "حساب کاربری", to: "/profile" },
    ...(footer.LinkAboutUs ? [{ title: "درباره ما", to: footer.LinkAboutUs }] : []),
    ...(footer.LinkContactUs ? [{ title: "تماس با ما", to: footer.LinkContactUs }] : []),
    ...(footer.LinkFAQ ? [{ title: "سؤالات متداول", to: footer.LinkFAQ }] : []),
    ...(footer.LinkArticles ? [{ title: "مقالات", to: footer.LinkArticles }] : []),
  ];

  return (
    <footer id="contact" className="relative mt-16 overflow-hidden border-t border-border/70 bg-card">
      <div className="pointer-events-none absolute -right-32 -top-40 size-[26rem] rounded-full bg-primary/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 size-96 rounded-full bg-sky-200/30 blur-3xl" />

      <div className="store-container relative">
        {/* بنر فراخوان فوتر */}
        <div className="brand-gradient relative -mt-px overflow-hidden rounded-b-[2rem] px-6 py-7 text-white shadow-float sm:px-9 sm:py-8">
          <div className="pointer-events-none absolute -left-10 -top-16 size-56 rounded-full border-[30px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 size-64 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20 sm:flex">
                <Headphones className="size-6" />
              </span>
              <div>
                <p className="flex items-center gap-2 text-lg font-black sm:text-xl">
                  <Sparkles className="size-5 text-amber-300 sm:hidden" />
                  تجربه‌ای متفاوت از خرید آنلاین
                </p>
                <p className="mt-1.5 max-w-xl text-xs leading-6 text-blue-50/85 sm:text-sm">
                  هزاران کالای باکیفیت، قیمت‌های رقابتی و پشتیبانی واقعی؛ در
                  آدینامارکت کنار شما هستیم.
                </p>
              </div>
            </div>
            <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
              <Link
                to="/products"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-extrabold text-primary shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 sm:flex-none"
              >
                شروع خرید
                <ArrowLeft className="size-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 sm:flex-none"
              >
                تماس با پشتیبانی
              </Link>
            </div>
          </div>
        </div>

        {/* بخش اصلی فوتر */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-14">
          {/* معرفی فروشگاه */}
          <div className="lg:col-span-4">
            <Link to="/" className="mb-5 flex w-fit items-center gap-3">
              <div className="flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={footer.SiteName || "آدینامارکت"}
                    className="size-full object-contain p-1"
                  />
                ) : (
                  <img
                    src="/adinaLogo.png"
                    alt={footer.SiteName || "آدینامارکت"}
                    className="size-full object-contain p-1"
                  />
                )}
              </div>

              <div>
                <span className="block text-lg font-black text-foreground">
                  {footer.SiteName || "آدینامارکت"}
                </span>
                <span className="mt-1 block text-xs font-medium text-primary">
                  خرید آسان، مطمئن و سریع
                </span>
              </div>
            </Link>

            <p className="max-w-md whitespace-pre-line text-sm leading-8 text-muted-foreground">
              {footer.AboutText}
            </p>

            {socialLinks.length > 0 && (
              <div className="mt-7">
                <h3 className="mb-3 text-sm font-extrabold text-foreground">
                  در شبکه‌های اجتماعی همراه ما باشید
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {socialLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.title}
                        href={item.url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={item.title}
                        aria-label={item.title}
                        className="flex size-11 items-center justify-center rounded-2xl border border-border bg-background text-muted-foreground transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:shadow-primary/20"
                      >
                        <Icon className="size-[19px]" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* لینک‌ها */}
          <div className="lg:col-span-2">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-extrabold text-foreground sm:text-base">
              <span className="h-5 w-1 rounded-full bg-primary" />
              دسترسی سریع
            </h2>

            <ul className="space-y-3">
              {quickLinks.map((item) => {
                const linkClass =
                  "group flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary";
                const content = (
                  <>
                    <ArrowLeft className="size-3.5 text-primary/40 transition-transform group-hover:-translate-x-1 group-hover:text-primary" />
                    {item.title}
                  </>
                );

                return (
                  <li key={item.title}>
                    {isExternalUrl(item.to) ? (
                      <a
                        href={item.to.trim()}
                        target={/^https?:/i.test(item.to.trim()) ? "_blank" : undefined}
                        rel={/^https?:/i.test(item.to.trim()) ? "noopener noreferrer" : undefined}
                        className={linkClass}
                      >
                        {content}
                      </a>
                    ) : (
                      <Link to={item.to.trim()} className={linkClass}>
                        {content}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ارتباط با ما */}
          <div className="lg:col-span-3">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-extrabold text-foreground sm:text-base">
              <span className="h-5 w-1 rounded-full bg-primary" />
              ارتباط با ما
            </h2>

            <div className="space-y-3">
              {footer.Phone1 && (
                <a
                  href={`tel:${footer.Phone1}`}
                  className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-background/60 p-3 transition-all hover:border-primary/25 hover:bg-card hover:shadow-sm"
                  dir="rtl"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary transition group-hover:bg-primary group-hover:text-white">
                    <Phone className="size-[18px]" />
                  </div>
                  <div>
                    <span className="mb-0.5 block text-[11px] text-muted-foreground">
                      شماره تماس
                    </span>
                    <span className="text-sm font-bold text-foreground" dir="ltr">
                      {footer.Phone1}
                    </span>
                  </div>
                </a>
              )}

              {footer.Phone2 && (
                <a
                  href={`tel:${footer.Phone2}`}
                  className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-background/60 p-3 transition-all hover:border-primary/25 hover:bg-card hover:shadow-sm"
                  dir="rtl"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary transition group-hover:bg-primary group-hover:text-white">
                    <Phone className="size-[18px]" />
                  </div>
                  <div>
                    <span className="mb-0.5 block text-[11px] text-muted-foreground">
                      شماره تماس دوم
                    </span>
                    <span className="text-sm font-bold text-foreground" dir="ltr">
                      {footer.Phone2}
                    </span>
                  </div>
                </a>
              )}

              {footer.Address && (
                <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/60 p-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
                    <MapPin className="size-[18px]" />
                  </div>
                  <div>
                    <span className="mb-0.5 block text-[11px] text-muted-foreground">آدرس</span>
                    <span className="whitespace-pre-line text-sm leading-7 text-foreground">
                      {footer.Address}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* نمادهای اعتماد */}
          <div className="lg:col-span-3">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-extrabold text-foreground sm:text-base">
              <span className="h-5 w-1 rounded-full bg-primary" />
              نمادهای اعتماد
            </h2>

            <div className="rounded-3xl border border-border/70 bg-background/60 p-5">
              <div className="flex flex-wrap items-center justify-center gap-3">
                {enamadUrl && (
                  <a
                    href={footer.EnamadImageUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-[5.5rem] items-center justify-center rounded-2xl border border-border bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <img
                      src={enamadUrl}
                      alt="نماد اعتماد الکترونیکی"
                      className="max-h-full max-w-full object-contain"
                    />
                  </a>
                )}

                {samandehiUrl && (
                  <a
                    href={footer.SamandehiUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-[5.5rem] items-center justify-center rounded-2xl border border-border bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <img
                      src={samandehiUrl}
                      alt="نماد ساماندهی"
                      className="max-h-full max-w-full object-contain"
                    />
                  </a>
                )}

                {reziUrl && (
                  <div className="flex size-[5.5rem] items-center justify-center rounded-2xl border border-border bg-white p-3">
                    <img
                      src={reziUrl}
                      alt="نماد رضایت"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                )}

                {!enamadUrl && !samandehiUrl && !reziUrl && (
                  <div className="py-4 text-center">
                    <ShieldCheck className="mx-auto mb-3 size-10 text-primary/25" />
                    <p className="text-xs leading-6 text-muted-foreground">
                      اطلاعات نمادهای اعتماد در دسترس نیست
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-1.5 border-t border-border/70 pt-4 text-center">
                {[
                  { icon: Truck, label: "ارسال سریع" },
                  { icon: BadgeCheck, label: "ضمانت اصالت" },
                  { icon: ShieldCheck, label: "پرداخت امن" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1.5">
                    <Icon className="size-4 text-primary" />
                    <span className="text-[10px] font-semibold text-muted-foreground">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* نوار پایین */}
        <div className="border-t border-border/70 py-5">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-right">
            <p className="text-xs leading-6 text-muted-foreground">{footer.Copyright}</p>

            <div className="flex items-center gap-2 text-xs font-medium text-primary">
              <ShieldCheck className="size-4" />
              <span>تجربه خرید امن و آسان</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
