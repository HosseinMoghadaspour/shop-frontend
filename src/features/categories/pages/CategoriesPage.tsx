import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import {
  ChevronLeft,
  FolderOpen,
  Home,
  Package,
  Search,
  X,
  ArrowRight,
  Layers,
  SearchX,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories, type CategoryNode } from "@/services/categories.api";
import { getCategoryIcon } from "../category-icon";

type CategoryItem = Omit<CategoryNode, "children"> & { children: CategoryItem[] };

function flattenCategories(
  categories: CategoryItem[],
  ancestors: CategoryItem[] = [],
): Array<{ category: CategoryItem; ancestors: CategoryItem[] }> {
  return categories.flatMap((category) => [
    { category, ancestors },
    ...flattenCategories(category.children ?? [], [...ancestors, category]),
  ]);
}

function findCategoryPath(
  categories: CategoryItem[],
  id: number,
  ancestors: CategoryItem[] = [],
): CategoryItem[] | null {
  for (const category of categories) {
    const path = [...ancestors, category];
    if (category.id === id) return path;
    const nested = findCategoryPath(category.children ?? [], id, path);
    if (nested) return nested;
  }
  return null;
}

function CategoryTile({ category, pathLabel }: { category: CategoryItem; pathLabel?: string }) {
  const Icon = getCategoryIcon(category.iconName);
  const hasChildren = (category.children?.length ?? 0) > 0;
  const destination = hasChildren
    ? `/categories?categoryId=${category.id}`
    : `/products?categoryId=${category.id}`;

  return (
    <Link
      to={destination}
      className="group relative flex min-w-0 items-center gap-3.5 overflow-hidden rounded-2xl border border-border/70 bg-card p-3.5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-4"
      aria-label={
        hasChildren
          ? `مشاهده زیرمجموعه‌های ${category.name}`
          : `مشاهده محصولات دسته‌بندی ${category.name}`
      }
    >
      <span className="pointer-events-none absolute -left-8 -top-8 size-24 rounded-full bg-primary/[0.05] opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />

      <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/[0.08] to-sky-100/70 text-primary transition-all duration-300 group-hover:from-primary group-hover:to-blue-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/25">
        <Icon className="size-6" strokeWidth={1.8} />
      </span>

      <span className="relative min-w-0 flex-1">
        <span className="block truncate text-sm font-extrabold text-foreground transition-colors group-hover:text-primary">
          {category.name}
        </span>
        <span className="mt-1 block truncate text-[11px] text-muted-foreground">
          {pathLabel
            ? pathLabel
            : hasChildren
              ? `${category.children.length.toLocaleString("fa-IR")} زیر‌دسته`
              : "مشاهده محصولات"}
        </span>
      </span>

      <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/70 text-muted-foreground transition-all duration-300 group-hover:bg-primary group-hover:text-white">
        <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
      </span>
    </Link>
  );
}

export function CategoriesPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const selectedId = Number(searchParams.get("categoryId"));
  const hasSelectedId = Number.isSafeInteger(selectedId) && selectedId > 0;

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await getCategories()) as CategoryItem[],
    staleTime: 5 * 60 * 1000,
  });

  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);
  const allCategories = useMemo(() => flattenCategories(categories), [categories]);
  const selectedPath = useMemo(
    () => (hasSelectedId ? findCategoryPath(categories, selectedId) : null),
    [categories, hasSelectedId, selectedId],
  );
  const selectedCategory = selectedPath?.[selectedPath.length - 1] ?? null;
  const visibleCategories = selectedCategory ? selectedCategory.children ?? [] : categories;

  const normalizedSearch = search.trim().toLocaleLowerCase("fa");
  const filteredCategories = useMemo(
    () =>
      allCategories.filter(({ category }) =>
        category.name.toLocaleLowerCase("fa").includes(normalizedSearch),
      ),
    [allCategories, normalizedSearch],
  );

  const listTitle = normalizedSearch
    ? "نتایج جست‌وجو"
    : selectedCategory
      ? "زیر‌دسته‌ها"
      : "دسته‌های اصلی";

  return (
    <section dir="rtl" className="pb-4">
      {/* هدر */}
      <div className="relative mb-6 overflow-hidden rounded-[1.8rem] border border-primary/10 bg-gradient-to-bl from-[#0b1f7a] via-[#153fc9] to-[#2e6bff] p-5 text-white shadow-float sm:p-8">
        <div className="pointer-events-none absolute -left-12 -top-20 size-60 rounded-full border-[32px] border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-28 right-8 size-72 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-[0.15]" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <nav aria-label="مسیر دسته‌بندی" className="mb-3 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-blue-100/80">
              <Link to="/" className="inline-flex items-center gap-1 transition hover:text-white">
                <Home className="size-3.5" />
                خانه
              </Link>
              <ChevronLeft className="size-3.5 text-blue-200/50" />
              <Link to="/categories" className="transition hover:text-white">
                دسته‌بندی‌ها
              </Link>
              {selectedPath?.map((category) => (
                <span key={category.id} className="inline-flex items-center gap-1.5">
                  <ChevronLeft className="size-3.5 text-blue-200/50" />
                  {category.id === selectedId ? (
                    <span className="text-white">{category.name}</span>
                  ) : (
                    <Link
                      className="transition hover:text-white"
                      to={`/categories?categoryId=${category.id}`}
                    >
                      {category.name}
                    </Link>
                  )}
                </span>
              ))}
            </nav>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-50 backdrop-blur">
              <FolderOpen className="size-3.5" />
              راهنمای خرید
            </span>

            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-4xl">
              {selectedCategory?.name ?? "دسته‌بندی محصولات"}
            </h1>

            <p className="mt-2.5 max-w-xl text-xs leading-7 text-blue-50/85 sm:text-sm">
              {selectedCategory
                ? "زیر‌دسته موردنظرت را انتخاب کن تا به محصولات همان گروه برسی."
                : "دسته موردنظرت را انتخاب کن و مرحله‌به‌مرحله به محصولات مرتبط برس."}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="جستجو بین دسته‌بندی‌ها..."
                aria-label="جستجو بین دسته‌بندی‌ها"
                className="h-12 rounded-2xl border-white/20 bg-white/95 pr-10 pl-10 text-sm text-foreground shadow-lg placeholder:text-muted-foreground"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="پاک کردن جستجو"
                  className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-blue-50 backdrop-blur sm:w-auto">
              <Layers className="size-4" />
              {allCategories.length.toLocaleString("fa-IR")} دسته‌بندی در فروشگاه
            </div>
          </div>
        </div>
      </div>

      {/* عنوان لیست */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-foreground sm:text-xl">{listTitle}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {normalizedSearch
              ? `${filteredCategories.length.toLocaleString("fa-IR")} نتیجه پیدا شد`
              : selectedCategory
                ? `${visibleCategories.length.toLocaleString("fa-IR")} زیر‌دسته برای «${selectedCategory.name}»`
                : "برای مشاهده محصولات، یک دسته‌بندی را انتخاب کنید"}
          </p>
        </div>

        {selectedCategory && !normalizedSearch && (
          <Link
            to={`/products?categoryId=${selectedCategory.id}`}
            className="inline-flex h-10 items-center gap-2 rounded-2xl bg-primary px-4 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90"
          >
            مشاهده محصولات این دسته
            <ArrowLeft className="size-4" />
          </Link>
        )}
      </div>

      {categoriesQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-[84px] rounded-2xl" />
          ))}
        </div>
      ) : categoriesQuery.isError ? (
        <div className="rounded-[1.8rem] border border-rose-100 bg-card p-10 text-center shadow-card">
          <FolderOpen className="mx-auto size-10 text-rose-300" />
          <p className="mt-3 font-bold text-foreground">دریافت دسته‌بندی‌ها با خطا مواجه شد.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            لطفاً اتصال اینترنت را بررسی و دوباره تلاش کن.
          </p>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => void categoriesQuery.refetch()}
          >
            <RefreshCw className="me-2 size-4" />
            تلاش مجدد
          </Button>
        </div>
      ) : hasSelectedId && !selectedCategory ? (
        <div className="rounded-[1.8rem] border border-dashed border-border bg-card px-5 py-14 text-center">
          <FolderOpen className="mx-auto size-10 text-muted-foreground/50" />
          <p className="mt-3 font-bold text-foreground">
            این دسته‌بندی پیدا نشد یا در فروشگاه فعال نیست.
          </p>
          <Link
            to="/categories"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80"
          >
            <ArrowRight className="size-4" /> بازگشت به دسته‌های اصلی
          </Link>
        </div>
      ) : normalizedSearch ? (
        filteredCategories.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCategories.map(({ category, ancestors }) => (
              <CategoryTile
                key={category.id}
                category={category}
                pathLabel={
                  ancestors.length > 0
                    ? ancestors.map((item) => item.name).join(" / ")
                    : undefined
                }
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[1.8rem] border border-dashed border-border bg-card px-5 py-14 text-center">
            <SearchX className="mx-auto size-10 text-muted-foreground/50" />
            <p className="mt-3 font-bold text-foreground">دسته‌بندی‌ای با این نام پیدا نشد.</p>
            <Button variant="link" className="mt-1 text-primary" onClick={() => setSearch("")}>
              پاک کردن جست‌وجو
            </Button>
          </div>
        )
      ) : visibleCategories.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleCategories.map((category) => (
            <CategoryTile key={category.id} category={category} />
          ))}
        </div>
      ) : selectedCategory ? (
        <div className="rounded-[1.8rem] border border-border/70 bg-card p-10 text-center shadow-card">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/[0.07] text-primary">
            <Package className="size-8" />
          </span>
          <p className="mt-4 font-extrabold text-foreground">این دسته‌بندی زیر‌دسته‌ای ندارد.</p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            برای مشاهده کالاهای این گروه وارد صفحه محصولات شو.
          </p>
          <Link
            to={`/products?categoryId=${selectedCategory.id}`}
            className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90"
          >
            مشاهده محصولات
            <ArrowLeft className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="rounded-[1.8rem] border border-dashed border-border bg-card p-12 text-center text-sm text-muted-foreground">
          هنوز دسته‌بندی‌ای برای نمایش وجود ندارد.
        </div>
      )}
    </section>
  );
}
