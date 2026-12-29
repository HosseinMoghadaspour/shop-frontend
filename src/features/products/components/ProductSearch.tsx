import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";

interface ProductSearchProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function ProductSearch({ value, onChange, onClear }: ProductSearchProps) {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute right-4 top-1/2 z-10 size-[18px] -translate-y-1/2 text-muted-foreground" />

      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="جستجوی محصول..."
        aria-label="جستجوی محصول"
        className="h-12 rounded-2xl border-border/80 bg-card pr-11 pl-11 text-sm shadow-xs transition focus-visible:ring-4 focus-visible:ring-primary/10"
      />

      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="پاک کردن جستجو"
          className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
