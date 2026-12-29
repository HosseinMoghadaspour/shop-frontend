import type { AdminCategory } from "../services/admin-categories.api";

export type CategoryTreeNode = {
  category: AdminCategory;
  /** 0 for a root. */
  depth: number;
  children: CategoryTreeNode[];
  /** Index among siblings, in display order. */
  index: number;
  /** How many siblings this node has, itself included. */
  siblingCount: number;
};

export type CategoryRow = {
  category: AdminCategory;
  depth: number;
  /** Effective parent, or null for a root. */
  parentKey: number | null;
  childCount: number;
  /** Every node below this one, at any depth. */
  descendantCount: number;
  hasChildren: boolean;
  /** Edges come from the real sibling list, so they stay honest while filtering. */
  canMoveUp: boolean;
  canMoveDown: boolean;
};

const faNumberFormatter = new Intl.NumberFormat("fa-IR");

export function toFaNumber(value: number): string {
  return faNumberFormatter.format(value);
}

/** Converts Persian and Arabic digits to Latin digits. */
function toEnDigits(value: string): string {
  return value
    .replace(/[\u06F0-\u06F9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0),
    )
    .replace(/[\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    );
}

/** Folds case, ZWNJ and Arabic letter variants, as the other searches do. */
export function fold(value: string): string {
  return toEnDigits(value.toLowerCase())
    .replace(/[\u200c\u200e\u200f]/g, "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[آأإ]/g, "ا")
    .trim();
}

function compareCategories(a: AdminCategory, b: AdminCategory): number {
  return (
    a.sortOrder - b.sortOrder ||
    a.name.localeCompare(b.name, "fa") ||
    a.id - b.id
  );
}

/**
 * Resolves every category to the parent it actually hangs under. A parent id
 * that is missing from the loaded set, points at the node itself, or would
 * close a cycle is treated as a root so the tree can never swallow a branch.
 */
function resolveParentMap(
  categories: AdminCategory[],
): Map<number, number | null> {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const parentMap = new Map<number, number | null>();

  for (const category of categories) {
    const rawParentId = category.parentId;
    if (
      rawParentId == null ||
      rawParentId === 0 ||
      rawParentId === category.id ||
      !byId.has(rawParentId)
    ) {
      parentMap.set(category.id, null);
      continue;
    }

    const seen = new Set<number>([category.id]);
    let cursor: number | null = rawParentId;
    let cyclic = false;
    while (cursor != null) {
      if (seen.has(cursor) || !byId.has(cursor)) {
        cyclic = true;
        break;
      }
      seen.add(cursor);
      cursor = byId.get(cursor)?.parentId ?? null;
    }
    parentMap.set(category.id, cyclic ? null : rawParentId);
  }

  return parentMap;
}

/** Orders the flat rows into a tree. Depth is unbounded. */
export function buildCategoryTree(
  categories: AdminCategory[],
): CategoryTreeNode[] {
  const parentMap = resolveParentMap(categories);
  const byParent = new Map<number | null, AdminCategory[]>();

  for (const category of categories) {
    const parentKey = parentMap.get(category.id) ?? null;
    const list = byParent.get(parentKey);
    if (list) list.push(category);
    else byParent.set(parentKey, [category]);
  }

  const walk = (parentKey: number | null, depth: number): CategoryTreeNode[] => {
    const siblings = (byParent.get(parentKey) ?? [])
      .slice()
      .sort(compareCategories);
    return siblings.map((category, index) => ({
      category,
      depth,
      index,
      siblingCount: siblings.length,
      children: walk(category.id, depth + 1),
    }));
  };

  return walk(null, 0);
}

function countDescendants(node: CategoryTreeNode): number {
  return node.children.reduce(
    (sum, child) => sum + 1 + countDescendants(child),
    0,
  );
}

export function matchesNode(node: CategoryTreeNode, needle: string): boolean {
  const haystack = fold(
    `${node.category.name} ${node.category.code} ${node.category.parentName ?? ""}`,
  );
  return needle.split(/\s+/).every((token) => haystack.includes(token));
}

/**
 * Marks every node accepted by `matches` plus every ancestor on the way to
 * it, so a hit deep in the tree keeps the path that leads to it visible.
 */
export function markMatchingPaths(
  nodes: CategoryTreeNode[],
  matches: (node: CategoryTreeNode) => boolean,
  keep: Set<number>,
): boolean {
  let kept = false;
  for (const node of nodes) {
    const childKept = markMatchingPaths(node.children, matches, keep);
    if (matches(node) || childKept) {
      keep.add(node.category.id);
      kept = true;
    }
  }
  return kept;
}

/** Depth-first walk that honours `collapsed` and the active filter. */
export function flattenVisible(
  nodes: CategoryTreeNode[],
  options: {
    collapsed: Set<number>;
    /** While filtering every branch is forced open so matches stay visible. */
    forceOpen: boolean;
    keep: Set<number> | null;
  },
  depth = 0,
  parentKey: number | null = null,
  out: CategoryRow[] = [],
): CategoryRow[] {
  const { collapsed, forceOpen, keep } = options;

  for (const node of nodes) {
    if (keep && !keep.has(node.category.id)) continue;
    out.push({
      category: node.category,
      depth,
      parentKey,
      childCount: node.children.length,
      descendantCount: countDescendants(node),
      hasChildren: node.children.length > 0,
      canMoveUp: node.index > 0,
      canMoveDown: node.index < node.siblingCount - 1,
    });

    const open = forceOpen || !collapsed.has(node.category.id);
    if (open && node.children.length > 0) {
      flattenVisible(
        node.children,
        options,
        depth + 1,
        node.category.id,
        out,
      );
    }
  }

  return out;
}

/** Every node id that has children - the set «بستن همه» collapses. */
export function branchIds(
  nodes: CategoryTreeNode[],
  out = new Set<number>(),
): Set<number> {
  for (const node of nodes) {
    if (node.children.length > 0) out.add(node.category.id);
    branchIds(node.children, out);
  }
  return out;
}

/** The siblings of `categoryId`, in their real display order. */
export function siblingsOf(
  categories: AdminCategory[],
  categoryId: number,
): AdminCategory[] {
  const parentMap = resolveParentMap(categories);
  const parentKey = parentMap.get(categoryId) ?? null;
  return categories
    .filter((category) => (parentMap.get(category.id) ?? null) === parentKey)
    .sort(compareCategories);
}

/** Ids of every descendant of `categoryId`. */
export function descendantIds(
  categories: AdminCategory[],
  categoryId: number,
): Set<number> {
  const parentMap = resolveParentMap(categories);
  const descendants = new Set<number>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const category of categories) {
      const parentKey = parentMap.get(category.id) ?? null;
      if (
        parentKey !== null &&
        (parentKey === categoryId || descendants.has(parentKey)) &&
        !descendants.has(category.id)
      ) {
        descendants.add(category.id);
        changed = true;
      }
    }
  }
  return descendants;
}
