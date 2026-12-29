import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CircleAlert,
  Eye,
  EyeOff,
  FolderTree,
  Images,
  Package,
  PackageSearch,
  RefreshCw,
  ShoppingBag,
  ClipboardList,
  Receipt,
  Store,
  CreditCard,
  Headset,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAdminDashboardStats,
  type AdminDashboardStats,
} from "@/features/admin/services/admin-dashboard.api";

const numberFormat = new Intl.NumberFormat("fa-IR");

const initialStats: AdminDashboardStats = {
  products: { total: 0, visible: 0, hidden: 0 },
  categories: { total: 0, visible: 0, hidden: 0 },
};

function StatCard({
  title,
  value,
  caption,
  icon: Icon,
  tone,
  bar,
}: {
  title: string;
  value: number;
  caption: string;
  icon: typeof Package;
  tone: "green" | "blue" | "amber" | "violet";
  bar: number;
}) {
  const tones = {
    green: {
      icon: "from-emerald-500 to-teal-600 shadow-emerald-500/25",
      bar: "bg-emerald-500",
      chip: "bg-emerald-50 text-emerald-700",
    },
    blue: {
      icon: "from-sky-500 to-blue-600 shadow-sky-500/25",
      bar: "bg-sky-500",
      chip: "bg-sky-50 text-sky-700",
    },
    amber: {
      icon: "from-amber-500 to-orange-600 shadow-amber-500/25",
      bar: "bg-amber-500",
      chip: "bg-amber-50 text-amber-700",
    },
    violet: {
      icon: "from-violet-500 to-purple-600 shadow-violet-500/25",
      bar: "bg-violet-500",
      chip: "bg-violet-50 text-violet-700",
    },
  }[tone];

  return (
    <Card className="group relative overflow-hidden rounded-3xl border-border/70 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <div className={`pointer-events-none absolute -left-10 -top-12 size-32 rounded-full bg-gradient-to-br ${tones.icon} opacity-[0.07] blur-2xl`} />
      <CardContent className="relative p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">{title}</p>
            <p className="mt-2.5 text-3xl font-black tracking-tight text-foreground tabular-nums">
              {numberFormat.format(value)}
            </p>
          </div>
          <span
            className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${tones.icon}`}
          >
            <Icon className="size-5" />
          </span>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full transition-all duration-700 ${tones.bar}`}
            style={{ width: `${Math.max(4, Math.min(100, bar))}%` }}
          />
        </div>
        <p className="mt-3 text-[11px] leading-5 text-muted-foreground">{caption}</p>
      </CardContent>
    </Card>
  );
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت آمار داشبورد ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const quickActions = [
    {
      title: "مدیریت کالاها",
      description: "بارگذاری تصویر، انتخاب تصویر اصلی و کنترل نمایش کالاها",
      to: "/admin/products",
      icon: PackageSearch,
      tint: "from-emerald-500 to-teal-600",
    },
    {
      title: "مدیریت سفارش‌ها",
      description: "بررسی سفارش‌ها، تعیین هزینه ارسال و به‌روزرسانی وضعیت",
      to: "/admin/orders",
      icon: ClipboardList,
      tint: "from-sky-500 to-blue-600",
    },
    {
      title: "دسته‌بندی‌ها",
      description: "تنظیم آیکون، ترتیب و وضعیت نمایش دسته‌بندی‌ها",
      to: "/admin/categories",
      icon: FolderTree,
      tint: "from-violet-500 to-purple-600",
    },
    {
      title: "اسلایدرها",
      description: "ساخت بنر، بارگذاری تصویر و کنترل نمایش صفحه اصلی",
      to: "/admin/sliders",
      icon: Images,
      tint: "from-amber-500 to-orange-600",
    },
    {
      title: "رسیدهای پرداخت",
      description: "بررسی و تأیید یا رد رسیدهای کارت‌به‌کارت مشتریان",
      to: "/admin/payment-receipts",
      icon: Receipt,
      tint: "from-rose-500 to-pink-600",
    },
    {
      title: "درخواست‌ها و پشتیبانی",
      description: "پاسخ به پیام‌ها و درخواست‌های لغو سفارش مشتریان",
      to: "/admin/order-requests",
      icon: Headset,
      tint: "from-cyan-500 to-sky-600",
    },
    {
      title: "شعب فروشگاه",
      description: "مدیریت شهر، انبار، آدرس و موقعیت جغرافیایی شعب",
      to: "/admin/branches",
      icon: Store,
      tint: "from-teal-500 to-emerald-600",
    },
    {
      title: "روش‌های پرداخت",
      description: "فعال یا غیرفعال کردن روش‌های پرداخت فروشگاه",
      to: "/admin/payment-methods",
      icon: CreditCard,
      tint: "from-indigo-500 to-blue-600",
    },
  ];

  const todayLabel = new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const productHiddenRatio =
    stats.products.total > 0 ? (stats.products.hidden / stats.products.total) * 100 : 0;
  const productVisibleRatio =
    stats.products.total > 0 ? (stats.products.visible / stats.products.total) * 100 : 0;
  const categoryVisibleRatio =
    stats.categories.total > 0 ? (stats.categories.visible / stats.categories.total) * 100 : 0;
  const categoryHiddenRatio =
    stats.categories.total > 0 ? (stats.categories.hidden / stats.categories.total) * 100 : 0;

  return (
    <section dir="rtl" className="admin-page">
      {/* بنر خوش‌آمدگویی */}
      <div className="brand-gradient relative overflow-hidden rounded-[1.8rem] p-5 text-white shadow-float sm:p-7">
        <div className="pointer-events-none absolute -left-14 -top-20 size-60 rounded-full border-[32px] border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-28 right-1/4 size-72 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-[0.15]" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-50 backdrop-blur">
              <Sparkles className="size-3.5 text-amber-300" />
              {todayLabel}
            </span>
            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-[1.75rem]">
              به داشبورد مدیریت خوش آمدید
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-7 text-blue-50/85 sm:text-sm">
              وضعیت کالاها و دسته‌بندی‌های فروشگاه را در یک نگاه ببینید و سریع به
              بخش‌های موردنیاز دسترسی پیدا کنید.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Button
              variant="secondary"
              onClick={() => void loadStats()}
              disabled={loading}
              className="h-11 rounded-2xl bg-white/15 text-xs font-bold text-white backdrop-blur hover:bg-white/25"
            >
              <RefreshCw className={`me-2 size-4 ${loading ? "animate-spin" : ""}`} />
              بروزرسانی آمار
            </Button>
            <Link
              to="/"
              className="inline-flex h-11 items-center gap-2 rounded-2xl bg-white px-4 text-xs font-extrabold text-primary shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5"
            >
              <ExternalLink className="size-4" />
              مشاهده فروشگاه
            </Link>
          </div>
        </div>
      </div>

      {/* آمار */}
      <section>
        {error ? (
          <Card className="rounded-3xl border-destructive/20 bg-destructive/5">
            <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />
                <div>
                  <p className="font-bold text-foreground">آمار فعلاً بارگذاری نشد</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{error}</p>
                </div>
              </div>
              <Button variant="outline" className="rounded-xl" onClick={() => void loadStats()}>
                <RefreshCw className="me-2 size-4" /> تلاش دوباره
              </Button>
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-44 rounded-3xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="کل کالاها"
              value={stats.products.total}
              caption={`${numberFormat.format(stats.products.visible)} کالا در سایت نمایش داده می‌شود`}
              icon={Package}
              tone="green"
              bar={productVisibleRatio}
            />
            <StatCard
              title="کالاهای مخفی"
              value={stats.products.hidden}
              caption="کالاهایی که در سایت نمایش داده نمی‌شوند"
              icon={EyeOff}
              tone="amber"
              bar={productHiddenRatio}
            />
            <StatCard
              title="کل دسته‌بندی‌ها"
              value={stats.categories.total}
              caption={`${numberFormat.format(stats.categories.visible)} دسته‌بندی قابل نمایش است`}
              icon={FolderTree}
              tone="blue"
              bar={categoryVisibleRatio}
            />
            <StatCard
              title="دسته‌بندی‌های مخفی"
              value={stats.categories.hidden}
              caption="قابل بررسی در بخش مدیریت دسته‌بندی‌ها"
              icon={Eye}
              tone="violet"
              bar={categoryHiddenRatio}
            />
          </div>
        )}
      </section>

      {/* دسترسی سریع */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-foreground">دسترسی سریع</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              بخش‌هایی که بیشتر به آن‌ها نیاز دارید
            </p>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-primary/[0.07] px-3 py-1 text-[11px] font-bold text-primary sm:inline-flex">
            <ShoppingBag className="size-3.5" />
            ۸ بخش مدیریتی
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map(({ title, description, to, icon: Icon, tint }) => (
            <Link
              key={to}
              to={to}
              className="group rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <Card className="h-full rounded-3xl border-border/70 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/25 group-hover:shadow-soft">
                <CardContent className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tint} text-white shadow-lg`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground transition-all duration-300 group-hover:bg-primary group-hover:text-white">
                      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-extrabold text-foreground">{title}</h3>
                  <p className="mt-1.5 flex-1 text-xs leading-6 text-muted-foreground">
                    {description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </section>
  );
}
