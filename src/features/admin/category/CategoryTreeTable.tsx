import { useMemo, useState, type DragEvent as ReactDragEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  FolderTree,
  Loader2,
  MoreHorizontal,
  Palette,
  Search,
  SearchX,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { getApiAssetUrl } from "@/lib/api-url";
import { cn } from "@/lib/utils";
import type { AdminCategory } from "../services/admin-categories.api";
import { CATEGORY_ICONS } from "./category-icons";
import {
  branchIds,
  buildCategoryTree,
  flattenVisible,
  fold,
  markMatchingPaths,
  matchesNode,
  toFaNumber,
  type CategoryRow,
} from "./category-tree";

/** Indentation step per tree level, in pixels. */
const INDENT = 20;

type VisibilityFilter = "all" | "visible" | "hidden";

type DropTarget = { id: number; place: "before" | "after" };

type CategoryTreeTableProps = {
  categories: AdminCategory[];
  busyKey: string | null;
  onToggleVisibility: (category: AdminCategory) => void;
  onEditIcon: (category: AdminCategory) => void;
  onEditParent: (category: AdminCategory) => void;
  onMove: (category: AdminCategory, direction: "up" | "down") => void;
  onReorder: (
    draggedId: number,
    targetId: number,
    place: "before" | "after",
  ) => void;
};

function CategoryIconBox({ category }: { category: AdminCategory }) {
  const SelectedIcon = CATEGORY_ICONS.find(
    (item) => item.name === category.iconName,
  )?.icon;
  const imageUrl = category.image ? getApiAssetUrl(category.image) : "";

  return (
    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
      {SelectedIcon ? (
        <SelectedIcon className="size-3.5 text-muted-foreground" />
      ) : imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          className="size-4 object-contain"
          loading="lazy"
        />
      ) : (
        <FolderTree className="size-3 text-muted-foreground opacity-60" />
      )}
    </span>
  );
}

function CategoryRowActions({
  row,
  busy,
  onToggleVisibility,
  onEditIcon,
  onEditParent,
  onMove,
}: {
  row: CategoryRow;
  busy: boolean;
  onToggleVisibility: (category: AdminCategory) => void;
  onEditIcon: (category: AdminCategory) => void;
  onEditParent: (category: AdminCategory) => void;
  onMove: (category: AdminCategory, direction: "up" | "down") => void;
}) {
  const category = row.category;

  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="size-7 rounded-lg"
        aria-label={`انتقال «${category.name}» به بالا`}
        title="انتقال به بالا"
        disabled={busy || !row.canMoveUp}
        onClick={() => onMove(category, "up")}
      >
        <ArrowUp className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="size-7 rounded-lg"
        aria-label={`انتقال «${category.name}» به پایین`}
        title="انتقال به پایین"
        disabled={busy || !row.canMoveDown}
        onClick={() => onMove(category, "down")}
      >
        <ArrowDown className="size-4" />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-7 rounded-lg"
              disabled={busy}
              aria-label={`اقدام‌های دسته «${category.name}»`}
            />
          }
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem
            disabled={busy || (!category.isActive && !category.isVisible)}
            onClick={() => onToggleVisibility(category)}
          >
            {category.isVisible ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
            {category.isVisible ? "مخفی کردن در سایت" : "نمایش در سایت"}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={busy}
            onClick={() => onEditIcon(category)}
          >
            <Palette className="size-4" />
            انتخاب آیکون
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={busy || !category.isActive}
            onClick={() => onEditParent(category)}
          >
            <FolderTree className="size-4" />
            تغییر دسته والد
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function CategoriesEmptyState({
  hasCategories,
  onClearFilters,
}: {
  hasCategories: boolean;
  onClearFilters: () => void;
}) {
  return (
    <tr>
      <td colSpan={5} className="h-auto p-0 whitespace-normal">
        <div className="flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-[8px] border-dashed p-6 text-center text-balance md:p-10">
          <div className="flex max-w-sm flex-col items-center gap-2">
            <div className="mb-2 flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-muted text-foreground">
              {hasCategories ? <SearchX size={16} /> : <FolderTree size={16} />}
            </div>
            <div className="font-heading text-sm font-medium tracking-tight">
              {hasCategories
                ? "دسته‌ای با این جست‌وجو پیدا نشد."
                : "دسته‌ای وجود ندارد."}
            </div>
            <div className="text-sm/relaxed text-muted-foreground">
              {hasCategories
                ? "نام یا کد دسته‌بندی را متفاوت بنویسید یا فیلتر وضعیت را تغییر دهید."
                : "دسته‌بندی‌ها از سیستم حسابداری دریافت می‌شوند."}
            </div>
          </div>
          {hasCategories && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClearFilters}
            >
              پاک کردن جست‌وجو و فیلتر
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function CategoriesToolbar({
  search,
  onSearchChange,
  visibility,
  onVisibilityChange,
  resultCount,
  filtering,
  collapsedCount,
  branchCount,
  onExpandAll,
  onCollapseAll,
}: {
  search: string;
  onSearchChange: (next: string) => void;
  visibility: VisibilityFilter;
  onVisibilityChange: (next: VisibilityFilter) => void;
  resultCount: number;
  filtering: boolean;
  collapsedCount: number;
  branchCount: number;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}) {
  const filters: { value: VisibilityFilter; label: string }[] = [
    { value: "all", label: "همه" },
    { value: "visible", label: "نمایش داده‌شده" },
    { value: "hidden", label: "مخفی" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-0 flex-1 sm:max-w-xs">
        <Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="جست‌وجو در نام و کد…"
          aria-label="جست‌وجو در دسته‌بندی‌ها"
          className="h-9 ps-8"
        />
      </div>

      {filtering && (
        <span className="text-xs text-muted-foreground">
          {toFaNumber(resultCount)} نتیجه
        </span>
      )}

      <div
        role="group"
        className="flex flex-wrap items-center gap-1"
        aria-label="فیلتر وضعیت نمایش"
      >
        {filters.map((filter) => (
          <Button
            key={filter.value}
            type="button"
            size="sm"
            variant={visibility === filter.value ? "secondary" : "ghost"}
            aria-pressed={visibility === filter.value}
            onClick={() => onVisibilityChange(filter.value)}
            className="h-8 rounded-lg px-2.5 text-xs"
          >
            {filter.label}
          </Button>
        ))}
      </div>

      <div className="ms-auto flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 rounded-lg px-2.5 text-xs"
          disabled={collapsedCount === 0}
          onClick={onExpandAll}
        >
          باز کردن همه
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 rounded-lg px-2.5 text-xs"
          disabled={collapsedCount >= branchCount}
          onClick={onCollapseAll}
        >
          بستن همه
        </Button>
      </div>
    </div>
  );
}

function CategoryTableRow({
  row,
  isOpen,
  isDragged,
  dropPlace,
  filtering,
  busy,
  rowBusy,
  onToggle,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
  onMove,
  onToggleVisibility,
  onEditIcon,
  onEditParent,
}: {
  row: CategoryRow;
  isOpen: boolean;
  isDragged: boolean;
  dropPlace: DropTarget["place"] | null;
  filtering: boolean;
  busy: boolean;
  rowBusy: boolean;
  onToggle: (id: number) => void;
  onDragStart: (row: CategoryRow, event: ReactDragEvent) => void;
  onDragEnd: () => void;
  onDragOver: (row: CategoryRow, event: ReactDragEvent) => void;
  onDragLeave: (id: number) => void;
  onDrop: (row: CategoryRow, event: ReactDragEvent) => void;
  onMove: (category: AdminCategory, direction: "up" | "down") => void;
  onToggleVisibility: (category: AdminCategory) => void;
  onEditIcon: (category: AdminCategory) => void;
  onEditParent: (category: AdminCategory) => void;
}) {
  const category = row.category;
  const extraDescendants = row.descendantCount - row.childCount;

  return (
    <tr
      data-dragging={isDragged ? "" : undefined}
      draggable={!filtering && !busy}
      className={cn(
        "relative border-b border-border/40 transition-colors last:border-0",
        "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-200",
        "hover:bg-[color-mix(in_srgb,var(--card),var(--color-black)_2%)] dark:hover:bg-[color-mix(in_srgb,var(--card),var(--color-white)_2%)]",
        !filtering &&
          !busy &&
          "cursor-grab data-dragging:cursor-grabbing data-dragging:opacity-40",
        dropPlace === "before" &&
          "[&>td]:shadow-[inset_0_2px_0_0_var(--primary)]",
        dropPlace === "after" &&
          "[&>td]:shadow-[inset_0_-2px_0_0_var(--primary)]",
      )}
      onDragStart={(event) => onDragStart(row, event)}
      onDragEnd={onDragEnd}
      onDragOver={(event) => onDragOver(row, event)}
      onDragLeave={(event) => {
        if (
          event.currentTarget.contains(event.relatedTarget as Node | null)
        ) {
          return;
        }
        onDragLeave(category.id);
      }}
      onDrop={(event) => onDrop(row, event)}
    >
      <td className="relative bg-clip-padding p-2.5 align-middle leading-none whitespace-nowrap tabular-nums">
        {/* One dashed guide per ancestor level, spanning the full cell so
            consecutive rows draw a continuous rail down each tree level. */}
        {Array.from({ length: row.depth }).map((_, level) => (
          <span
            key={level}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-px border-s border-dashed border-border/70"
            style={{ insetInlineStart: (level + 1) * INDENT + 14 }}
          />
        ))}

        <div
          className="flex items-start gap-2"
          style={{ paddingInlineStart: row.depth * INDENT }}
        >
          {row.hasChildren ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="ms-3.5 size-7 shrink-0 rounded-lg"
              aria-expanded={isOpen}
              aria-label={
                isOpen
                  ? `بستن زیردسته‌های «${category.name}»`
                  : `باز کردن زیردسته‌های «${category.name}»`
              }
              disabled={filtering}
              onClick={() => onToggle(category.id)}
            >
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  !isOpen && "-rotate-90",
                )}
              />
            </Button>
          ) : (
            <span aria-hidden="true" className="ms-3.5 size-7 shrink-0" />
          )}

          <CategoryIconBox category={category} />

          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-medium">{category.name}</span>
              {rowBusy && (
                <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
              )}
            </span>
            <span
              dir="ltr"
              className="truncate text-right text-xs text-muted-foreground"
            >
              <span className="font-mono">{category.code || "—"}</span>
              {category.parentName && (
                <>
                  <span className="mx-1 opacity-50">·</span>
                  <span>{category.parentName}</span>
                </>
              )}
            </span>
          </div>
        </div>
      </td>

      <td className="bg-clip-padding p-2.5 align-middle leading-none whitespace-nowrap tabular-nums">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge
            variant={category.isVisible ? "default" : "outline"}
            className="gap-1"
          >
            {category.isVisible ? (
              <Eye className="size-3" />
            ) : (
              <EyeOff className="size-3" />
            )}
            {category.isVisible ? "نمایش در سایت" : "مخفی در سایت"}
          </Badge>
          {!category.isActive && (
            <Badge variant="destructive">غیرفعال در حسابداری</Badge>
          )}
        </div>
      </td>

      <td className="bg-clip-padding p-2.5 align-middle leading-none whitespace-nowrap tabular-nums">
        <span className="flex flex-col gap-1">
          <span
            className={cn(
              "text-sm tabular-nums",
              row.childCount === 0 && "text-muted-foreground",
            )}
          >
            {toFaNumber(row.childCount)}
          </span>
          {extraDescendants > 0 && (
            <span className="text-xs text-muted-foreground">
              {toFaNumber(extraDescendants)} در زیرشاخه‌ها
            </span>
          )}
        </span>
      </td>

      <td className="bg-clip-padding p-2.5 align-middle leading-none whitespace-nowrap tabular-nums">
        <span
          className={cn(
            "text-sm tabular-nums",
            category.sortOrder === 0 && "text-muted-foreground",
          )}
        >
          {toFaNumber(category.sortOrder)}
        </span>
      </td>

      <td className="bg-clip-padding p-2.5 align-middle leading-none whitespace-nowrap tabular-nums">
        <CategoryRowActions
          row={row}
          busy={busy}
          onToggleVisibility={onToggleVisibility}
          onEditIcon={onEditIcon}
          onEditParent={onEditParent}
          onMove={onMove}
        />
      </td>
    </tr>
  );
}

/**
 * The catalog tree as a table, following the Velin categories design: one
 * row per visible node, indented by depth with dashed ancestor rails, a
 * chevron on branches, rolled-up counts, sibling-only drag & drop and row
 * actions. It is wired to the shop admin API (visibility, icon, parent,
 * display order) instead of Velin's local mock store.
 */
export function CategoryTreeTable({
  categories,
  busyKey,
  onToggleVisibility,
  onEditIcon,
  onEditParent,
  onMove,
  onReorder,
}: CategoryTreeTableProps) {
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState<VisibilityFilter>("all");
  const [dragId, setDragId] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);

  const tree = useMemo(() => buildCategoryTree(categories), [categories]);
  const branches = useMemo(() => branchIds(tree), [tree]);

  const needle = fold(search);
  const searching = needle !== "";
  const filtering = searching || visibility !== "all";

  const keep = useMemo(() => {
    if (!filtering) return null;
    const keepSet = new Set<number>();
    markMatchingPaths(
      tree,
      (node) => {
        const matchesSearch = !searching || matchesNode(node, needle);
        const matchesVisibility =
          visibility === "all" ||
          (visibility === "visible"
            ? node.category.isVisible
            : !node.category.isVisible);
        return matchesSearch && matchesVisibility;
      },
      keepSet,
    );
    return keepSet;
  }, [tree, searching, needle, visibility, filtering]);

  const rows = useMemo(
    () =>
      flattenVisible(tree, {
        collapsed,
        forceOpen: filtering,
        keep,
      }),
    [tree, collapsed, filtering, keep],
  );

  const draggedRow = useMemo(
    () =>
      dragId === null
        ? null
        : (rows.find((row) => row.category.id === dragId) ?? null),
    [dragId, rows],
  );

  const toggle = (id: number) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const endDrag = () => {
    setDragId(null);
    setDropTarget(null);
  };

  const handleDragStart = (row: CategoryRow, event: ReactDragEvent) => {
    if (filtering || busyKey !== null) {
      event.preventDefault();
      return;
    }
    if (
      event.target instanceof Element &&
      event.target.closest("button, a, [role=menu], [role=menuitem]")
    ) {
      event.preventDefault();
      return;
    }
    if (!event.dataTransfer) return;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(row.category.id));
    setDragId(row.category.id);
  };

  const handleDragOver = (row: CategoryRow, event: ReactDragEvent) => {
    if (!draggedRow || row.category.id === dragId) return;
    if (row.parentKey !== draggedRow.parentKey) {
      if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
      setDropTarget((prev) => (prev ? null : prev));
      return;
    }
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    const rect = event.currentTarget.getBoundingClientRect();
    const place = event.clientY < rect.top + rect.height / 2
      ? "before"
      : "after";
    setDropTarget((prev) =>
      prev?.id === row.category.id && prev.place === place
        ? prev
        : { id: row.category.id, place },
    );
  };

  const handleDrop = (row: CategoryRow, event: ReactDragEvent) => {
    event.preventDefault();
    if (
      draggedRow &&
      dropTarget?.id === row.category.id &&
      row.parentKey === draggedRow.parentKey &&
      dragId !== null
    ) {
      onReorder(dragId, dropTarget.id, dropTarget.place);
    }
    endDrag();
  };

  const handleDragLeaveRow = (id: number) => {
    setDropTarget((prev) => (prev?.id === id ? null : prev));
  };

  const hasCategories = categories.length > 0;
  const busy = busyKey !== null;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <CategoriesToolbar
        search={search}
        onSearchChange={setSearch}
        visibility={visibility}
        onVisibilityChange={setVisibility}
        resultCount={rows.length}
        filtering={filtering}
        collapsedCount={collapsed.size}
        branchCount={branches.size}
        onExpandAll={() => setCollapsed(new Set())}
        onCollapseAll={() => setCollapsed(new Set(branches))}
      />

      <div className="relative overflow-hidden rounded-xl bg-card shadow-[var(--shadow-card)] ring-1 ring-foreground/10">
        <div className="relative w-full overflow-x-auto overflow-y-hidden">
          <table className="w-full min-w-[720px] caption-bottom text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="h-10 px-2.5 text-start align-middle leading-none font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                  دسته‌بندی
                </th>
                <th className="h-10 px-2.5 text-start align-middle leading-none font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                  وضعیت
                </th>
                <th className="h-10 px-2.5 text-start align-middle leading-none font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                  زیردسته‌ها
                </th>
                <th className="h-10 px-2.5 text-start align-middle leading-none font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                  ترتیب
                </th>
                <th className="h-10 w-px px-2.5" />
              </tr>
            </thead>
            <tbody className="relative">
              {rows.length === 0 ? (
                <CategoriesEmptyState
                  hasCategories={hasCategories}
                  onClearFilters={() => {
                    setSearch("");
                    setVisibility("all");
                  }}
                />
              ) : (
                rows.map((row) => (
                  <CategoryTableRow
                    key={row.category.id}
                    row={row}
                    isOpen={filtering || !collapsed.has(row.category.id)}
                    isDragged={dragId === row.category.id}
                    dropPlace={
                      dropTarget?.id === row.category.id
                        ? dropTarget.place
                        : null
                    }
                    filtering={filtering}
                    busy={busy}
                    rowBusy={
                      busyKey !== null &&
                      busyKey.endsWith(`-${row.category.id}`)
                    }
                    onToggle={toggle}
                    onDragStart={handleDragStart}
                    onDragEnd={endDrag}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeaveRow}
                    onDrop={handleDrop}
                    onMove={onMove}
                    onToggleVisibility={onToggleVisibility}
                    onEditIcon={onEditIcon}
                    onEditParent={onEditParent}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
