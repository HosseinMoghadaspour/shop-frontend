import { useCallback, useEffect, useState } from "react";
import { FolderTree, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getAllAdminCategories,
  setCategoryDisplayOrder,
  setCategoryIcon,
  setCategoryParent,
  setCategoryVisibility,
  type AdminCategory,
} from "@/features/admin/services/admin-categories.api";
import { CATEGORY_ICONS } from "@/features/admin/category/category-icons";
import { siblingsOf } from "@/features/admin/category/category-tree";
import { CategoryTreeTable } from "@/features/admin/category/CategoryTreeTable";
import {
  CategoryIconDialog,
  CategoryParentDialog,
} from "@/features/admin/category/CategoryDialogs";

/**
 * Re-numbers siblings after a move. Only rows whose `sortOrder` actually
 * changes are patched, so a no-op drag never touches the server.
 */
async function persistSiblingOrder(
  siblings: AdminCategory[],
  orderedIds: number[],
) {
  const byId = new Map(siblings.map((item) => [item.id, item]));
  const changes: Array<{ id: number; sortOrder: number }> = [];

  orderedIds.forEach((id, index) => {
    const category = byId.get(id);
    if (category && category.sortOrder !== index) {
      changes.push({ id, sortOrder: index });
    }
  });

  await Promise.all(
    changes.map((change) =>
      setCategoryDisplayOrder(change.id, change.sortOrder),
    ),
  );
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [iconTarget, setIconTarget] = useState<AdminCategory | null>(null);
  const [parentTarget, setParentTarget] = useState<AdminCategory | null>(null);

  const loadCategories = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);

    try {
      const data = await getAllAdminCategories();
      setCategories(data.categories);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "دریافت دسته‌بندی‌ها ناموفق بود.",
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const data = await getAllAdminCategories();
        if (active) setCategories(data.categories);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "دریافت دسته‌بندی‌ها ناموفق بود.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const runAction = useCallback(
    async (
      key: string,
      action: () => Promise<unknown>,
      successMessage: string,
    ) => {
      setBusyKey(key);
      setError(null);

      try {
        await action();
        toast.success(successMessage);
        await loadCategories(true);
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "انجام عملیات ناموفق بود.",
        );
        return false;
      } finally {
        setBusyKey(null);
      }
    },
    [loadCategories],
  );

  function handleToggleVisibility(category: AdminCategory) {
    const nextValue = !category.isVisible;
    void runAction(
      `visibility-${category.id}`,
      () => setCategoryVisibility(category.id, nextValue),
      nextValue
        ? `نمایش «${category.name}» در سایت فعال شد.`
        : `«${category.name}» از سایت مخفی شد.`,
    );
  }

  async function handleSaveIcon(iconName: string | null) {
    if (!iconTarget) return;
    const target = iconTarget;
    const label = iconName
      ? (CATEGORY_ICONS.find((item) => item.name === iconName)?.label ??
        iconName)
      : null;
    const message = label
      ? `آیکون «${label}» برای «${target.name}» ذخیره شد.`
      : `آیکون اختصاصی «${target.name}» حذف شد.`;

    const ok = await runAction(
      `icon-${target.id}`,
      () => setCategoryIcon(target.id, iconName),
      message,
    );
    if (ok) setIconTarget(null);
  }

  async function handleSaveParent(parentId: number | null) {
    if (!parentTarget) return;
    const target = parentTarget;
    const parentName =
      parentId === null
        ? null
        : (categories.find((item) => item.id === parentId)?.name ??
          target.parentName);
    const message =
      parentId === null
        ? `«${target.name}» به دسته اصلی منتقل شد.`
        : `«${target.name}» زیرمجموعه «${parentName ?? "دسته انتخاب‌شده"}» شد.`;

    const ok = await runAction(
      `parent-${target.id}`,
      () => setCategoryParent(target.id, parentId),
      message,
    );
    if (ok) setParentTarget(null);
  }

  function handleMove(category: AdminCategory, direction: "up" | "down") {
    const siblings = siblingsOf(categories, category.id);
    const index = siblings.findIndex((item) => item.id === category.id);
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || swapIndex < 0 || swapIndex >= siblings.length) return;

    const orderedIds = siblings.map((item) => item.id);
    [orderedIds[index], orderedIds[swapIndex]] = [
      orderedIds[swapIndex],
      orderedIds[index],
    ];

    void runAction(
      `order-${category.id}`,
      () => persistSiblingOrder(siblings, orderedIds),
      `جایگاه «${category.name}» ${direction === "up" ? "بالاتر" : "پایین‌تر"} رفت.`,
    );
  }

  function handleReorder(
    draggedId: number,
    targetId: number,
    place: "before" | "after",
  ) {
    const siblings = siblingsOf(categories, draggedId);
    if (
      !siblings.some((item) => item.id === draggedId) ||
      !siblings.some((item) => item.id === targetId)
    ) {
      return;
    }

    const originalIds = siblings.map((item) => item.id);
    const orderedIds = originalIds.filter((id) => id !== draggedId);
    const targetIndex = orderedIds.indexOf(targetId);
    orderedIds.splice(
      targetIndex + (place === "after" ? 1 : 0),
      0,
      draggedId,
    );

    if (orderedIds.every((id, index) => id === originalIds[index])) return;

    const dragged = siblings.find((item) => item.id === draggedId);
    void runAction(
      `order-${draggedId}`,
      () => persistSiblingOrder(siblings, orderedIds),
      `جایگاه «${dragged?.name ?? "دسته"}» تغییر کرد.`,
    );
  }

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">
            <FolderTree className="size-5" />
            مدیریت فروشگاه
          </p>
          <h1 className="admin-title">دسته‌بندی‌ها</h1>
          <p className="admin-description">
            ساختار درختی، جایگاه، آیکون، ترتیب و وضعیت نمایش دسته‌بندی‌ها را
            مدیریت کنید. اطلاعات اصلی دسته‌بندی‌ها از سیستم حسابداری دریافت
            می‌شود.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void loadCategories()}
          disabled={loading || busyKey !== null}
        >
          <RefreshCw
            className={cn("me-2 size-4", loading && "animate-spin")}
          />
          به‌روزرسانی
        </Button>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-56 items-center justify-center gap-2 rounded-xl bg-card text-sm text-muted-foreground shadow-[var(--shadow-card)] ring-1 ring-foreground/10">
          <Loader2 className="size-5 animate-spin" />
          در حال دریافت دسته‌بندی‌ها...
        </div>
      ) : (
        <CategoryTreeTable
          categories={categories}
          busyKey={busyKey}
          onToggleVisibility={handleToggleVisibility}
          onEditIcon={setIconTarget}
          onEditParent={setParentTarget}
          onMove={handleMove}
          onReorder={handleReorder}
        />
      )}

      <CategoryIconDialog
        open={iconTarget !== null}
        onOpenChange={(open) => {
          if (!open && busyKey === null) setIconTarget(null);
        }}
        category={iconTarget}
        busy={busyKey !== null && busyKey === `icon-${iconTarget?.id}`}
        onSave={(iconName) => void handleSaveIcon(iconName)}
      />

      <CategoryParentDialog
        open={parentTarget !== null}
        onOpenChange={(open) => {
          if (!open && busyKey === null) setParentTarget(null);
        }}
        category={parentTarget}
        categories={categories}
        busy={busyKey !== null && busyKey === `parent-${parentTarget?.id}`}
        onSave={(parentId) => void handleSaveParent(parentId)}
      />
    </section>
  );
}
