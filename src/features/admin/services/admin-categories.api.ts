import { getApiErrorMessage } from "@/services/api/errors";
import { apiClient } from "@/services/api/client";

export type CategoryVisibilityFilter = "all" | "visible" | "hidden";

export interface AdminCategory {
  id: number;
  code: string;
  name: string;
  parentId: number | null;
  parentName: string | null;
  isActive: boolean;
  isVisible: boolean;
  sortOrder: number;
  image: string | null;
  iconName: string | null;
}

export interface AdminCategoriesResult {
  categories: AdminCategory[];
  parents: Array<{ id: number; name: string }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** Largest page the admin categories endpoint accepts. */
const MAX_PAGE_SIZE = 100;

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface ListResponse {
  success: boolean;
  message?: string;
  data: AdminCategory[];
  parents: Array<{ id: number; name: string }>;
  pagination: AdminCategoriesResult["pagination"];
}

export async function getAdminCategories(params: {
  search?: string;
  visibility: CategoryVisibilityFilter;
  page: number;
  limit: number;
}): Promise<AdminCategoriesResult> {
  try {
    const response = await apiClient.get<ListResponse>("/admin/categories", {
      params,
    });

    if (!response.data.success || !Array.isArray(response.data.data)) {
      throw new Error(response.data.message || "پاسخ فهرست دسته‌بندی‌ها معتبر نیست.");
    }

    return {
      categories: response.data.data,
      parents: response.data.parents ?? [],
      pagination: response.data.pagination,
    };
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "دریافت دسته‌بندی‌ها ناموفق بود."));
  }
}

/**
 * Loads every category across all pages so the admin tree can be drawn in
 * full - a tree that only knew about the first page would orphan children
 * whose parent lives on a later page.
 */
export async function getAllAdminCategories(): Promise<AdminCategoriesResult> {
  const first = await getAdminCategories({
    visibility: "all",
    page: 1,
    limit: MAX_PAGE_SIZE,
  });

  if (first.pagination.totalPages <= 1) return first;

  const rest = await Promise.all(
    Array.from({ length: first.pagination.totalPages - 1 }, (_, index) =>
      getAdminCategories({
        visibility: "all",
        page: index + 2,
        limit: MAX_PAGE_SIZE,
      }),
    ),
  );

  return {
    categories: [first, ...rest].flatMap((page) => page.categories),
    parents: first.parents,
    pagination: first.pagination,
  };
}

export async function setCategoryVisibility(id: number, isVisible: boolean) {
  try {
    const response = await apiClient.patch<ApiResponse<{ id: number; isVisible: boolean }>>(
      `/admin/categories/${id}/visibility`,
      { isVisible },
    );
    return response.data.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "تغییر وضعیت نمایش دسته‌بندی ناموفق بود."));
  }
}

export async function setCategoryDisplayOrder(id: number, sortOrder: number) {
  try {
    const response = await apiClient.patch<ApiResponse<{ id: number; sortOrder: number }>>(
      `/admin/categories/${id}/display-order`,
      { sortOrder },
    );
    return response.data.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "ذخیره ترتیب نمایش ناموفق بود."));
  }
}

export async function setCategoryIcon(id: number, iconName: string | null) {
  try {
    const response = await apiClient.patch<ApiResponse<{ id: number; iconName: string | null }>>(
      `/admin/categories/${id}/icon`,
      { iconName },
    );
    return response.data.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "ذخیره آیکون دسته‌بندی ناموفق بود."));
  }
}

export async function setCategoryParent(id: number, parentId: number | null) {
  try {
    const response = await apiClient.patch<ApiResponse<{
      id: number;
      parentId: number | null;
      parentName: string | null;
    }>>(`/admin/categories/${id}/parent`, { parentId });
    return response.data.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "تغییر والد دسته‌بندی ناموفق بود."));
  }
}
