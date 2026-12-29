import { useMemo, useState } from "react";
import { FolderTree, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminCategory } from "../services/admin-categories.api";
import { CategoryIconPicker } from "./CategoryIconPicker";
import { CATEGORY_ICONS } from "./category-icons";
import { descendantIds } from "./category-tree";

type IconPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: AdminCategory | null;
  busy: boolean;
  onSave: (iconName: string | null) => void;
};

export function CategoryIconDialog({
  open,
  onOpenChange,
  category,
  busy,
  onSave,
}: IconPickerDialogProps) {
  const [selected, setSelected] = useState("");
  const [wasOpen, setWasOpen] = useState(open);
  const [lastCategoryId, setLastCategoryId] = useState(category?.id ?? null);

  // Hydrate from the row being edited whenever the dialog opens or its target
  // changes, using the adjust-state-during-render pattern instead of an effect.
  if (open !== wasOpen || (category?.id ?? null) !== lastCategoryId) {
    setWasOpen(open);
    setLastCategoryId(category?.id ?? null);
    if (open && category) {
      setSelected(category.iconName ?? "");
    }
  }

  if (!category) return null;

  const currentValue = category.iconName ?? "";
  const currentLabel =
    CATEGORY_ICONS.find((item) => item.name === category.iconName)?.label ??
    (category.iconName ? category.iconName : "آیکون پیش‌فرض");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>انتخاب آیکون «{category.name}»</DialogTitle>
          <DialogDescription>
            آیکون نمایش‌داده‌شده کنار نام این دسته‌بندی در فروشگاه را انتخاب
            کنید. آیکون فعلی: {currentLabel}
          </DialogDescription>
        </DialogHeader>

        <CategoryIconPicker value={selected} onChange={setSelected} />

        <DialogFooter>
          {category.iconName && (
            <Button
              type="button"
              variant="ghost"
              className="sm:me-auto"
              disabled={busy}
              onClick={() => onSave(null)}
            >
              حذف آیکون
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            انصراف
          </Button>
          <Button
            type="button"
            disabled={busy || selected === currentValue || selected === ""}
            onClick={() => onSave(selected)}
          >
            {busy && <Loader2 className="me-1.5 size-4 animate-spin" />}
            ذخیره آیکون
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type ParentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: AdminCategory | null;
  categories: AdminCategory[];
  busy: boolean;
  onSave: (parentId: number | null) => void;
};

export function CategoryParentDialog({
  open,
  onOpenChange,
  category,
  categories,
  busy,
  onSave,
}: ParentDialogProps) {
  const [selected, setSelected] = useState("");
  const [wasOpen, setWasOpen] = useState(open);
  const [lastCategoryId, setLastCategoryId] = useState(category?.id ?? null);

  if (open !== wasOpen || (category?.id ?? null) !== lastCategoryId) {
    setWasOpen(open);
    setLastCategoryId(category?.id ?? null);
    if (open && category) {
      setSelected(category.parentId != null ? String(category.parentId) : "");
    }
  }

  const options = useMemo(() => {
    if (!category) return [];
    const excluded = descendantIds(categories, category.id);
    return categories
      .filter(
        (item) =>
          item.id !== category.id &&
          !excluded.has(item.id) &&
          (item.isActive || item.id === category.parentId),
      )
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "fa"));
  }, [categories, category]);

  if (!category) return null;

  const currentValue =
    category.parentId != null ? String(category.parentId) : "";
  const unchanged = selected === currentValue;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>جایگاه «{category.name}» در درخت</DialogTitle>
          <DialogDescription>
            این تغییر فقط ساختار نمایش فروشگاه را تغییر می‌دهد و به رابطه
            دسته‌ها در حسابداری دست نمی‌زند.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2">
            <FolderTree className="size-4 shrink-0 text-muted-foreground" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">جایگاه فعلی</span>
              <span className="truncate text-sm">
                {category.parentName
                  ? `زیر دسته‌ی «${category.parentName}»`
                  : "دسته‌ی اصلی"}
              </span>
            </div>
          </div>

          <label className="block space-y-2 text-sm font-medium">
            دسته والد
            <select
              value={selected}
              disabled={busy || !category.isActive}
              onChange={(event) => setSelected(event.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm font-normal outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 dark:bg-input/30"
            >
              <option value="">دسته اصلی (بدون والد)</option>
              {options.map((item) => (
                <option key={item.id} value={item.id} disabled={!item.isActive}>
                  {item.name}
                  {!item.isActive ? " (غیرفعال)" : ""}
                </option>
              ))}
            </select>
          </label>

          {!category.isActive && (
            <p className="text-xs leading-6 text-amber-700">
              این دسته‌بندی در حسابداری غیرفعال است و جایگاه آن قابل تغییر نیست.
            </p>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            انصراف
          </Button>
          <Button
            type="button"
            disabled={busy || unchanged || !category.isActive}
            onClick={() =>
              onSave(selected === "" ? null : Number(selected))
            }
          >
            {busy && <Loader2 className="me-1.5 size-4 animate-spin" />}
            ذخیره جایگاه
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
