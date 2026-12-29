import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  SearchX,
  AlertCircle,
  X,
  SlidersHorizontal,
  RotateCcw,
  LayoutGrid,
  PackageSearch,
  Home,
  ChevronLeft,
} from "lucide-react";

import { ProductGrid } from "../components/ProductGrid";
import { ProductPagination } from "../components/ProductPagination";
import { ProductSearch } from "../components/ProductSearch";
import { ProductGridSkeleton } from "../components/ProductGridSkeleton";
import { useProducts } from "../hooks/useProducts";
import { getCategories, type CategoryNode } from "@/services/categories.api";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

function flattenWithPath(
  nodes: CategoryNode[],
  ancestors: CategoryNode[] = [],
): Array<{ node: CategoryNode; path: CategoryNode[] }> {
  return nodes.flatMap((node) => [
    { node, path: [...ancestors, node] },
    ...flattenWithPath(node.children ?? [], [...ancestors, node]),
  ]);
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("categoryId");
  const categoryId =
    categoryParam && /^\d+$/.test(categoryParam) ? Number(categoryParam) : undefined;
  const searchParam = searchParams.get("search") ?? "";

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(searchParam);
  const [debouncedSearch, setDebouncedSearch] = useState(searchParam);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });

  const categoryIndex = useMemo(
    () => flattenWithPath(categoriesQuery.data ?? []),
    [categoriesQuery.data],
  );

  const activeCategoryEntry = categoryId
    ? categoryIndex.find((entry) => entry.node.id === categoryId)
    : undefined;
  const activeCategoryName = activeCategoryEntry?.node.name;
  const rootCategories = categoriesQuery.data ?? [];

  useEffect(() => {
    setSearch(searchParam);
    setPage(1);
  }, [searchParam, categoryId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  const { data, isLoading, isFetching, isError, refetch } = useProducts({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    categoryId,
  });

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleClearSearch() {
    setSearch("");
    setPage(1);
  }

  function handleSelectCategory(id?: number) {
    const nextParams = new URLSearchParams(searchParams);
    if (id) nextParams.set("categoryId", String(id));
    else nextParams.delete("categoryId");
    setSearchParams(nextParams);
    setPage(1);
  }

  function handleClearCategory() {
    handleSelectCategory(undefined);
  }

  function handleResetAll() {
    setSearch("");
    setSearchParams({});
    setPage(1);
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const totalItems = data?.pagination?.total;
  const hasActiveFilter = Boolean(categoryId || debouncedSearch);

  return (
    <section dir="rtl" className="pb-4">
      {/* هدر صفحه */}
      <div className="relative mb-6 overflow-hidden rounded-[1.8rem] border border-primary/10 bg-gradient-to-bl from-[#0b1f7a] via-[#153fc9] to-[#2e6bff] p-5 text-white shadow-float sm:p-8">
        <div className="pointer-events-none absolute -left-14 -top-20 size-60 rounded-full border-[32px] border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-28 right-10 size-72 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-[0.15]" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <nav aria-label="مسیر صفحه" className="mb-3 flex items-center gap-1.5 text-[11px] font-medium text-blue-100/80">
              <Link to="/" className="inline-flex items-center gap-1 transition hover:text-white">
                <Home className="size-3.5" />
                خانه
              </Link>
              <ChevronLeft className="size-3.5 text-blue-200/50" />
              {activeCategoryName ? (
                <>
                  <Link to="/products" className="transition hover:text-white">
                    محصولات
                  </Link>
                  <ChevronLeft className="size-3.5 text-blue-200/50" />
                  <span className="text-white">{activeCategoryName}</span>
                </>
              ) : (
                <span className="text-white">محصولات</span>
              )}
            </nav>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-50 backdrop-blur">
              <PackageSearch className="size-3.5" />
              {activeCategoryName ? "دسته‌بندی انتخاب‌شده" : "ویترین کامل فروشگاه"}
            </span>

            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-4xl">
              {activeCategoryName ? activeCategoryName : "همه محصولات"}
            </h1>

            <p className="mt-2.5 max-w-xl text-xs leading-7 text-blue-50/85 sm:text-sm">
              {activeCategoryName
                ? "بهترین کالاهای این دسته‌بندی را ببینید و با خیال راحت انتخاب کنید."
                : "هر آنچه برای یک خرید هوشمندانه و مطمئن نیاز دارید، همین‌جاست."}
            </p>
          </div>

          <div className="w-full lg:w-[360px]">
            <ProductSearch value={search} onChange={handleSearch} onClear={handleClearSearch} />
          </div>
        </div>
      </div>

      {/* فیلترهای دسته‌بندی */}
      {rootCategories.length > 0 && (
        <div className="scrollbar-none mb-6 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleSelectCategory(undefined)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition",
              !categoryId
                ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary",
            )}
          >
            <LayoutGrid className="size-3.5" />
            همه
          </button>
          {rootCategories.map((category) => {
            const isActive =
              activeCategoryEntry?.path.some((item) => item.id === category.id) ?? false;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleSelectCategory(category.id)}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-xs font-semibold transition",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary",
                )}
              >
                {category.name}
              </button>
            );
          })}
        </div>
      )}

      {/* نوار وضعیت و فیلترهای فعال */}
      {(hasActiveFilter || typeof totalItems === "number") && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-muted-foreground">
              <SlidersHorizontal className="size-3.5" />
              {hasActiveFilter ? "فیلترهای فعال:" : "نمایش همه محصولات"}
            </span>

            {categoryId && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1 font-semibold text-primary">
                {activeCategoryName ?? `دسته‌بندی #${categoryId}`}
                <button
                  type="button"
                  onClick={handleClearCategory}
                  className="rounded-full p-0.5 transition hover:bg-primary/15"
                  title="حذف فیلتر دسته‌بندی"
                  aria-label="حذف فیلتر دسته‌بندی"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}

            {debouncedSearch && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold text-slate-700">
                جستجو: «{debouncedSearch}»
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="rounded-full p-0.5 transition hover:bg-slate-200"
                  title="پاک کردن جستجو"
                  aria-label="پاک کردن جستجو"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-50"
              >
                <RotateCcw className="size-3" />
                حذف همه
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {isFetching && !isLoading && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-primary" role="status">
                <span className="size-2 animate-ping rounded-full bg-primary" />
                در حال به‌روزرسانی...
              </span>
            )}
            {typeof totalItems === "number" && !isLoading && (
              <span>
                <strong className="font-black text-foreground">
                  {totalItems.toLocaleString("fa-IR")}
                </strong>{" "}
                کالا
              </span>
            )}
          </div>
        </div>
      )}

      {/* محتوای اصلی */}
      {isLoading ? (
        <ProductGridSkeleton count={10} />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-[1.8rem] border border-rose-100 bg-card px-6 py-16 text-center shadow-card">
          <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <AlertCircle className="size-8" />
          </div>
          <h2 className="text-lg font-extrabold text-foreground">دریافت محصولات با خطا مواجه شد</h2>
          <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
            مشکلی در ارتباط با سرور پیش آمده است. لطفاً اتصال اینترنت خود را بررسی کرده و دوباره تلاش کنید.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-2xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90"
          >
            <RotateCcw className="size-4" />
            تلاش مجدد
          </button>
        </div>
      ) : !data || data.products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[1.8rem] border border-dashed border-border bg-card px-6 py-16 text-center">
          <div className="mb-4 flex size-18 items-center justify-center rounded-3xl bg-primary/[0.07] p-4 text-primary/70">
            <SearchX className="size-9" />
          </div>
          <h2 className="text-lg font-extrabold text-foreground">
            محصولی مطابق با جستجوی شما پیدا نشد
          </h2>
          <p className="mt-2 max-w-md text-sm leading-7 text-muted-foreground">
            {search
              ? `نتیجه‌ای برای عبارت «${search}» یافت نشد. املای کلمات را بررسی کنید یا از کلمات عمومی‌تر استفاده کنید.`
              : "در حال حاضر محصولی در این بخش موجود نیست."}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetAll}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-2xl border border-border bg-background px-5 text-sm font-bold text-foreground transition hover:border-primary/30 hover:text-primary"
            >
              <RotateCcw className="size-4" />
              مشاهده همه محصولات
            </button>
          )}
        </div>
      ) : (
        <div
          className={cn(
            "transition-opacity duration-200",
            isFetching ? "pointer-events-none opacity-60" : "opacity-100",
          )}
        >
          <ProductGrid products={data.products} />

          <div className="mt-10 border-t border-border/70 pt-6">
            <ProductPagination
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      )}
    </section>
  );
}
