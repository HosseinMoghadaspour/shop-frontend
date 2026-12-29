import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ProductGrid } from "../components/ProductGrid";
import { ProductGridSkeleton } from "../components/ProductGridSkeleton";
import { AmazingCountdown } from "@/features/products/components/AmazingCountdown";
import { ArrowLeft, RefreshCw } from "lucide-react";
import type { Product } from "@/services/products.api";

type SectionTheme = "plain" | "amazing" | "new" | "best" | "sug";

const themeStyles: Record<
  SectionTheme,
  {
    wrapper: string;
    icon: string;
    eyebrow: string;
    link: string;
    glow: string;
  }
> = {
  plain: {
    wrapper: "border-border/70 bg-card",
    icon: "bg-primary text-primary-foreground shadow-primary/25",
    eyebrow: "text-primary",
    link: "text-primary border-primary/20 bg-primary/[0.06] hover:bg-primary hover:text-white",
    glow: "bg-primary/10",
  },
  amazing: {
    wrapper:
      "border-rose-200/70 bg-gradient-to-bl from-rose-50 via-card to-amber-50/60",
    icon: "bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-rose-500/30",
    eyebrow: "text-rose-600",
    link: "text-rose-700 border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white",
    glow: "bg-rose-300/40",
  },
  new: {
    wrapper:
      "border-sky-200/70 bg-gradient-to-bl from-sky-50 via-card to-cyan-50/50",
    icon: "bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-500/30",
    eyebrow: "text-sky-700",
    link: "text-sky-800 border-sky-200 bg-sky-50 hover:bg-sky-600 hover:text-white",
    glow: "bg-sky-300/40",
  },
  best: {
    wrapper:
      "border-violet-200/70 bg-gradient-to-bl from-violet-50 via-card to-fuchsia-50/50",
    icon: "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/30",
    eyebrow: "text-violet-700",
    link: "text-violet-800 border-violet-200 bg-violet-50 hover:bg-violet-600 hover:text-white",
    glow: "bg-violet-300/40",
  },
  sug: {
    wrapper:
      "border-blue-200/70 bg-gradient-to-bl from-blue-50 via-card to-indigo-50/50",
    icon: "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-blue-500/30",
    eyebrow: "text-blue-700",
    link: "text-blue-800 border-blue-200 bg-blue-50 hover:bg-blue-600 hover:text-white",
    glow: "bg-blue-300/40",
  },
};

export function ProductSection({
  eyebrow,
  title,
  description,
  products,
  isLoading,
  isError,
  onRetry,
  theme = "plain",
  icon: SectionIcon,
}: {
  eyebrow: string;
  title: string;
  description: string | null;
  products: Product[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  theme?: SectionTheme;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const styles = themeStyles[theme];
  const isHorizontal = theme !== "plain";

  return (
    <section
      className={`relative isolate overflow-hidden rounded-[1.8rem] border p-4 shadow-card sm:p-6 lg:p-7 ${styles.wrapper}`}
    >
      <div
        className={`pointer-events-none absolute -left-16 -top-24 -z-10 size-64 rounded-full blur-3xl ${styles.glow}`}
      />

      <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          {SectionIcon && (
            <span
              className={`flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-lg ${styles.icon}`}
            >
              <SectionIcon className="size-6" />
            </span>
          )}
          <div className="min-w-0">
            <span
              className={`text-[11px] font-extrabold tracking-wide sm:text-xs ${styles.eyebrow}`}
            >
              {eyebrow}
            </span>
            <h2 className="mt-0.5 text-lg font-black tracking-tight text-foreground sm:text-[22px]">
              {title}
            </h2>
            {description && (
              <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-6 text-muted-foreground sm:text-sm">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          {theme === "amazing" && <AmazingCountdown />}
          <Link
            to="/products"
            className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-all hover:gap-2.5 ${styles.link}`}
          >
            <span>مشاهده همه</span>
            <ArrowLeft className="size-3.5" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <ProductGridSkeleton count={5} horizontal={isHorizontal} />
      ) : isError ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card/70 px-4 py-10 text-center backdrop-blur-sm">
          <p className="text-sm font-bold text-foreground">
            دریافت محصولات این بخش با خطا مواجه شد.
          </p>
          <Button variant="outline" className="rounded-xl shadow-sm" onClick={onRetry}>
            <RefreshCw className="me-2 size-4" />
            تلاش دوباره
          </Button>
        </div>
      ) : products?.length ? (
        <ProductGrid products={products} horizontal={isHorizontal} />
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-10 text-center text-sm font-medium text-muted-foreground">
          فعلاً محصولی برای نمایش در این بخش وجود ندارد.
        </div>
      )}
    </section>
  );
}
