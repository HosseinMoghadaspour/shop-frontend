import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  ShieldCheck,
  Sparkles,
  Flame,
  Clock,
  TrendingUp,
  Truck,
  Headphones,
  RotateCcw,
} from "lucide-react";
import {
  getAmazingProducts,
  getBestSellingProducts,
  getNewProducts,
  getProducts,
} from "@/services/products.api";
import { Slider } from "@/features/slider/slider";
import { Category } from "@/features/categories/categories";
import { useCartStore } from "@/stores/cart.store";
import { useAuthStore } from "@/stores/auth.store";
import { useSelectedBranchId } from "@/hooks/useSelectedBranchId";

import { PageLoader } from "@/components/ui/PageLoader";
import { ProductSection } from "../components/ProductSection";
import { StoreBranchSelector } from "@/layouts/StoreBranchSelector";

const benefits = [
  {
    icon: Truck,
    title: "ارسال سریع و مطمئن",
    description: "تحویل به موقع در سراسر کشور",
    tone: "from-sky-500 to-blue-600",
  },
  {
    icon: ShieldCheck,
    title: "پرداخت امن",
    description: "از ثبت سفارش تا تحویل کنار شماییم",
    tone: "from-emerald-500 to-teal-600",
  },
  {
    icon: BadgeCheck,
    title: "ضمانت اصالت کالا",
    description: "انتخاب‌هایی باکیفیت و اصل",
    tone: "from-violet-500 to-purple-600",
  },
  {
    icon: Headphones,
    title: "پشتیبانی پاسخگو",
    description: "همراه شما در تمام مراحل خرید",
    tone: "from-amber-500 to-orange-600",
  },
];

export function HomePage() {
  const fetchCart = useCartStore((state) => state.fetchCart);
  const branchId = useSelectedBranchId();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    void fetchCart();
  }, [fetchCart, branchId]);

  const recommendedQuery = useQuery({
    queryKey: ["products", "homepage-recommended", branchId],
    queryFn: () => getProducts({ page: 1, limit: 10 }),
  });
  const amazingQuery = useQuery({
    queryKey: ["products", "amazing", 12, branchId],
    queryFn: () => getAmazingProducts(12),
  });
  const newQuery = useQuery({
    queryKey: ["products", "new", 12, branchId],
    queryFn: () => getNewProducts(12),
  });
  const bestSellingQuery = useQuery({
    queryKey: ["products", "best-selling", 12, branchId],
    queryFn: () => getBestSellingProducts(12),
  });

  // The branded full-screen loader is reserved for the initial homepage load.
  if (
    recommendedQuery.isLoading &&
    amazingQuery.isLoading &&
    newQuery.isLoading &&
    bestSellingQuery.isLoading
  ) {
    return <PageLoader label="در حال آماده‌سازی فروشگاه..." />;
  }

  return (
    <div className="-mt-5 pb-10 sm:-mt-7 lg:-mt-8">
      {/* هیرو */}
      <section className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-primary/[0.08] via-primary/[0.03] to-transparent" />
        <div className="grid-pattern pointer-events-none absolute inset-x-0 top-0 -z-10 h-[320px] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />

        <div className="py-5 sm:py-7">
          <Slider />

          {/* دسته‌بندی‌ها */}
          <div className="mt-8 sm:mt-10">
            <Category />
          </div>

          {/* انتخاب شعبه و آدرس */}
          {isInitialized && isAuthenticated && (
            <div className="mt-7">
              <StoreBranchSelector />
            </div>
          )}

          {/* مزایای خرید */}
          <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {benefits.map(({ icon: Icon, title, description, tone }, index) => (
              <div
                key={title}
                className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-border/70 bg-card p-3 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-card sm:gap-4 sm:p-4"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-white shadow-md transition-transform duration-300 group-hover:scale-110 sm:size-12`}
                >
                  <Icon className="size-5 sm:size-[22px]" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-extrabold text-foreground sm:text-sm">
                    {title}
                  </h3>
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-5 text-muted-foreground sm:text-xs">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* بخش‌های محصولات */}
      <div className="mt-4 space-y-8 sm:mt-6 sm:space-y-10">
        <ProductSection
          eyebrow="تخفیف‌های ویژه روز"
          title="پیشنهاد شگفت‌انگیز"
          description="فرصت‌های محدودی که ارزش دیدن و خریدن دارند"
          products={amazingQuery.data}
          isLoading={amazingQuery.isLoading}
          isError={amazingQuery.isError}
          onRetry={() => void amazingQuery.refetch()}
          theme="amazing"
          icon={Flame}
        />

        <ProductSection
          eyebrow="تازه‌های فروشگاه"
          title="جدیدترین محصولات"
          description="آخرین کالاهای جذاب و باکیفیت اضافه‌شده"
          products={newQuery.data}
          isLoading={newQuery.isLoading}
          isError={newQuery.isError}
          onRetry={() => void newQuery.refetch()}
          theme="new"
          icon={Clock}
        />

        <ProductSection
          eyebrow="محبوب‌ترین انتخاب‌ها"
          title="پرفروش‌ترین محصولات"
          description="محصولاتی که بیشترین رضایت و خرید را داشته‌اند"
          products={bestSellingQuery.data}
          isLoading={bestSellingQuery.isLoading}
          isError={bestSellingQuery.isError}
          onRetry={() => void bestSellingQuery.refetch()}
          theme="best"
          icon={TrendingUp}
        />

        <ProductSection
          eyebrow="پیشنهاد ویژه شما"
          title="محصولات پیشنهادی"
          description="گلچین‌شده‌های ما برای یک شروع خرید عالی"
          products={recommendedQuery.data?.products}
          isLoading={recommendedQuery.isLoading}
          isError={recommendedQuery.isError}
          onRetry={() => void recommendedQuery.refetch()}
          theme="sug"
          icon={Sparkles}
        />

        {/* نوار اطمینان */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-[1.6rem] border border-dashed border-primary/25 bg-primary/[0.035] px-5 py-6 text-center sm:flex-row sm:text-right">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-card text-primary shadow-sm ring-1 ring-primary/15">
              <RotateCcw className="size-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-foreground">
                خیالتان از خرید راحت باشد
              </p>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">
                پشتیبانی واقعی، قیمت شفاف و ارسال مطمئن؛ هر سؤالی داشتید با ما در میان بگذارید.
              </p>
            </div>
          </div>
          <a
            href="/contact"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-2xl bg-card px-5 text-xs font-bold text-primary shadow-xs ring-1 ring-primary/15 transition hover:bg-primary hover:text-white"
          >
            ارتباط با پشتیبانی
          </a>
        </div>
      </div>
    </div>
  );
}
