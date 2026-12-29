import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, LayoutGrid, RefreshCw } from "lucide-react";
import { getCategories, type CategoryNode } from "@/services/categories.api";
import { getCategoryIcon } from "./category-icon";

function flattenCategories(items: CategoryNode[]): CategoryNode[] {
  return items.flatMap((item) => [item, ...flattenCategories(item.children ?? [])]);
}

export function Category() {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [autoplay] = useState(() =>
    Autoplay({ delay: 4200, stopOnInteraction: false, stopOnMouseEnter: true }),
  );

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });

  const categories = useMemo(
    () => flattenCategories(categoriesQuery.data ?? []),
    [categoriesQuery.data],
  );

  useEffect(() => {
    if (!api) return;

    const updateIndex = () => setSelectedIndex(api.selectedScrollSnap());
    updateIndex();
    api.on("select", updateIndex);
    api.on("reInit", updateIndex);

    return () => {
      api.off("select", updateIndex);
      api.off("reInit", updateIndex);
    };
  }, [api, categories.length]);

  if (categoriesQuery.isLoading) {
    return (
      <section dir="rtl" aria-label="در حال بارگذاری دسته‌بندی‌ها">
        <div className="mb-4 flex items-center justify-between">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-[104px] w-[112px] shrink-0 rounded-2xl sm:w-[124px]" />
          ))}
        </div>
      </section>
    );
  }

  if (categoriesQuery.isError) {
    return (
      <section dir="rtl" className="rounded-3xl border border-dashed border-border bg-card p-8 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          دریافت دسته‌بندی‌های فروشگاه با مشکل مواجه شد.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => void categoriesQuery.refetch()}
        >
          <RefreshCw className="me-2 size-4" />
          تلاش مجدد
        </Button>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section dir="rtl" aria-label="دسته‌بندی محصولات فروشگاه" className="relative">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <LayoutGrid className="size-[18px]" />
          </span>
          <div>
            <h2 className="text-base font-black text-foreground sm:text-lg">
              خرید بر اساس دسته‌بندی
            </h2>
            <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
              سریع‌تر به کالای موردنظرتان برسید
            </p>
          </div>
        </div>

        <Link
          to="/categories"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-bold text-foreground shadow-xs transition hover:border-primary/30 hover:text-primary"
        >
          همه دسته‌ها
          <ArrowLeft className="size-3.5" />
        </Link>
      </div>

      <Carousel
        setApi={setApi}
        plugins={[autoplay]}
        opts={{ loop: categories.length > 6, align: "start", direction: "rtl" }}
        className="relative w-full"
      >
        <CarouselContent className="-ms-2.5 items-stretch">
          {categories.map((category, index) => {
            const Icon = getCategoryIcon(category.iconName);

            return (
              <CarouselItem
                key={category.id}
                className="basis-[104px] ps-2.5 sm:basis-[118px] lg:basis-[128px]"
              >
                <Link
                  to={`/products?categoryId=${category.id}`}
                  aria-label={`مشاهده کالاهای دسته‌بندی ${category.name}`}
                  className="group flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card px-2 py-3.5 text-center shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/[0.08] to-sky-100/70 text-primary transition-all duration-300 group-hover:from-primary group-hover:to-blue-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/25">
                    <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="line-clamp-1 w-full text-[11px] font-bold text-foreground transition-colors group-hover:text-primary sm:text-xs">
                    {category.name}
                  </span>
                </Link>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {categories.length > 6 && (
        <div className="mx-auto mt-3 h-1 w-28 overflow-hidden rounded-full bg-border/80">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{
              width: `${((selectedIndex + 1) / categories.length) * 100}%`,
            }}
          />
        </div>
      )}
    </section>
  );
}

export default Category;
