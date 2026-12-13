import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CircleAlert,
  Eye,
  FolderTree,
  Images,
  Package,
  PackageSearch,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminDashboardStats, type AdminDashboardStats } from "@/features/admin/services/admin-dashboard.api";

const numberFormat = new Intl.NumberFormat("fa-IR");

const initialStats: AdminDashboardStats = {
  products: { total: 0, visible: 0, hidden: 0 },
  categories: { total: 0, visible: 0, hidden: 0 },
};

function StatCard({ title, value, caption, icon: Icon, tone }: {
  title: string;
  value: number;
  caption: string;
  icon: typeof Package;
  tone: "green" | "blue" | "amber" | "violet";
}) {
  const tones = {
    green: "bg-emerald-50 text-emerald-800 ring-emerald-100",
    blue: "bg-sky-50 text-sky-800 ring-sky-100",
    amber: "bg-amber-50 text-amber-800 ring-amber-100",
    violet: "bg-violet-50 text-violet-800 ring-violet-100",
  };
  return (
    <Card className="border-border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-3 text-3xl font-black tracking-tight text-foreground">{numberFormat.format(value)}</p>
          </div>
          <span className={`flex size-12 items-center justify-center rounded-2xl ring-1 ${tones[tone]}`}><Icon className="size-5" /></span>
        </div>
        <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">{caption}</p>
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

  useEffect(() => { void loadStats(); }, [loadStats]);

  const quickActions = [
    { title: "مدیریت کالاها", description: "بارگذاری تصویر، انتخاب تصویر اصلی و کنترل نمایش کالاها", to: "/admin/products", icon: PackageSearch, tag: "کالاها", tint: "bg-emerald-50 text-emerald-800" },
    { title: "دسته‌بندی‌های فروشگاه", description: "تنظیم آیکون، ترتیب و وضعیت نمایش دسته‌بندی‌ها", to: "/admin/categories", icon: FolderTree, tag: "دسته‌بندی", tint: "bg-sky-50 text-sky-800" },
    { title: "مدیریت اسلایدرها", description: "ساخت بنر، بارگذاری تصویر و کنترل نمایش صفحه اصلی", to: "/admin/sliders", icon: Images, tag: "اسلایدر", tint: "bg-violet-50 text-violet-800" },
  ];

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">نمای کلی</p>
          <h1 className="admin-title">داشبورد مدیریت</h1>
          <p className="admin-description">
            خلاصه وضعیت کالاها و دسترسی سریع به بخش‌های اصلی پنل مدیریت.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void loadStats()}
          disabled={loading}
        >
          <RefreshCw
            className={`me-2 size-4 ${loading ? "animate-spin" : ""}`}
          />
          بروزرسانی
        </Button>
      </header>

        <section>
          {error ? (
            <Card className="border-destructive/20 bg-destructive/5"><CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" /><div><p className="font-bold text-foreground">آمار فعلاً بارگذاری نشد</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{error}</p></div></div><Button variant="outline" onClick={() => void loadStats()}><RefreshCw className="me-2 size-4" /> تلاش دوباره</Button></CardContent></Card>
          ) : loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-36 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard title="کل کالاها" value={stats.products.total} caption={`${numberFormat.format(stats.products.visible)} کالا در سایت نمایش داده می‌شود`} icon={Package} tone="green" />
              <StatCard title="کالاهای مخفی" value={stats.products.hidden} caption="کالاهایی که در سایت نمایش ندارند" icon={Eye} tone="amber" />
              <StatCard title="کل دسته‌بندی‌ها" value={stats.categories.total} caption={`${numberFormat.format(stats.categories.visible)} دسته‌بندی قابل نمایش است`} icon={FolderTree} tone="blue" />
              <StatCard title="دسته‌بندی‌های مخفی" value={stats.categories.hidden} caption="قابل بررسی در مدیریت دسته‌بندی‌ها" icon={ShoppingBag} tone="violet" />
            </div>
          )}
        </section>

        <section className="grid gap-6">
          <div>
            <div className="mb-4"><h2 className="text-lg font-extrabold">دسترسی سریع</h2><p className="mt-1 text-sm text-muted-foreground">بخش‌هایی که بیشتر استفاده می‌کنید</p></div>
            <div className="grid gap-4 md:grid-cols-3">
              {quickActions.map(({ title, description, to, icon: Icon, tag, tint }) => (
                <Link key={to} to={to} className="group rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                  <Card className="h-full border-border shadow-sm transition duration-200 group-hover:-translate-y-1 group-hover:border-primary/30 group-hover:shadow-lg">
                    <CardContent className="p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-3"><span className={`flex size-12 items-center justify-center rounded-2xl ${tint}`}><Icon className="size-5" /></span><span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">{tag}</span></div>
                      <h3 className="mt-5 text-base font-extrabold">{title}</h3><p className="mt-2 min-h-[48px] text-sm leading-6 text-muted-foreground">{description}</p>
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">ورود به بخش <ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* <div>
            <div className="mb-4"><h2 className="text-lg font-extrabold">راهنمای مدیریت</h2><p className="mt-1 text-sm text-slate-500">چند یادآوری کاربردی</p></div>
            <Card className="h-[calc(100%-52px)] border-slate-200/80 shadow-sm">
              <CardContent className="space-y-5 p-5 sm:p-6">
                <div className="flex gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800"><ImagePlus className="size-5" /></span><div><p className="text-sm font-bold">تصاویر کالاها</p><p className="mt-1 text-xs leading-6 text-slate-500">برای نمایش بهتر کالاها، تصویر مناسب بارگذاری کنید و تصویر اصلی هر کالا را مشخص کنید.</p></div></div>
                <div className="flex gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-800"><FolderTree className="size-5" /></span><div><p className="text-sm font-bold">دسته‌بندی‌ها</p><p className="mt-1 text-xs leading-6 text-slate-500">آیکون، ترتیب و وضعیت نمایش را تنظیم کنید. نام و کد اصلی از سیستم حسابداری می‌آید.</p></div></div>
                <div className="flex gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800"><CheckCircle2 className="size-5" /></span><div><p className="text-sm font-bold">کنترل نمایش در سایت</p><p className="mt-1 text-xs leading-6 text-slate-500">پس از هر تغییر وضعیت، صفحه فروشگاه را بررسی کنید تا نتیجه درست نمایش داده شود.</p></div></div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs leading-6 text-slate-500">آمار سفارش‌ها و فروش پس از ایجاد API مدیریتی سفارش‌ها به این داشبورد اضافه خواهد شد.</div>
              </CardContent>
            </Card>
          </div> */}
        </section>
    </section>
  );
}
