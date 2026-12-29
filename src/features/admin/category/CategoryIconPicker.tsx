import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORY_ICONS } from "./category-icons";
import { fold } from "./category-tree";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function CategoryIconPicker({ value, onChange }: Props) {
  const [search, setSearch] = useState("");

  const icons = useMemo(() => {
    const query = fold(search);
    if (!query) return CATEGORY_ICONS;
    return CATEGORY_ICONS.filter((item) =>
      fold(`${item.name} ${item.label}`).includes(query),
    );
  }, [search]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="جست‌وجوی آیکون…"
          aria-label="جست‌وجوی آیکون"
          className="h-9 ps-8"
        />
      </div>

      <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto p-0.5 sm:grid-cols-4">
        {icons.map(({ name, label, icon: Icon }) => {
          const selected = value === name;

          return (
            <Button
              key={name}
              type="button"
              variant="outline"
              aria-label={`انتخاب آیکون ${label}`}
              aria-pressed={selected}
              title={label}
              onClick={() => onChange(name)}
              className={`relative flex h-auto min-h-20 flex-col items-center justify-center gap-2 rounded-lg border p-2 text-center text-xs transition ${
                selected
                  ? "border-primary bg-accent text-primary hover:bg-accent"
                  : "border-border hover:border-primary/40 hover:bg-accent/60"
              }`}
            >
              <Icon className="size-5" />
              <span className="line-clamp-2 leading-4">{label}</span>

              {selected && (
                <Check className="absolute start-1.5 top-1.5 size-3.5" />
              )}
            </Button>
          );
        })}
      </div>

      {icons.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          آیکونی با این عبارت پیدا نشد.
        </p>
      )}
    </div>
  );
}
