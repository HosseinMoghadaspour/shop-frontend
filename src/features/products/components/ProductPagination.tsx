import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProductPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function getPageItems(page: number, totalPages: number): Array<number | "start-ellipsis" | "end-ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items: Array<number | "start-ellipsis" | "end-ellipsis"> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) items.push("start-ellipsis");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < totalPages - 1) items.push("end-ellipsis");
  items.push(totalPages);

  return items;
}

export function ProductPagination({ page, totalPages, onPageChange }: ProductPaginationProps) {
  if (totalPages <= 1) return null;

  const items = getPageItems(page, totalPages);

  return (
    <nav aria-label="صفحه‌بندی محصولات" className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="صفحه قبلی"
          className="flex h-10 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-bold text-foreground shadow-xs transition hover:border-primary/30 hover:text-primary disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
          <span className="hidden sm:inline">قبلی</span>
        </button>

        {items.map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
              aria-label={`صفحه ${item.toLocaleString("fa-IR")}`}
              className={
                item === page
                  ? "size-10 rounded-xl bg-primary text-sm font-black text-primary-foreground shadow-md shadow-primary/25"
                  : "size-10 rounded-xl border border-border bg-card text-sm font-semibold text-muted-foreground transition hover:border-primary/30 hover:text-primary"
              }
            >
              {item.toLocaleString("fa-IR")}
            </button>
          ) : (
            <span
              key={item}
              aria-hidden="true"
              className="flex size-10 items-center justify-center text-sm font-bold text-muted-foreground"
            >
              …
            </span>
          ),
        )}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="صفحه بعدی"
          className="flex h-10 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-bold text-foreground shadow-xs transition hover:border-primary/30 hover:text-primary disabled:pointer-events-none disabled:opacity-40"
        >
          <span className="hidden sm:inline">بعدی</span>
          <ChevronLeft className="size-4" />
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        صفحه <span className="font-bold text-foreground">{page.toLocaleString("fa-IR")}</span> از{" "}
        {totalPages.toLocaleString("fa-IR")}
      </p>
    </nav>
  );
}
