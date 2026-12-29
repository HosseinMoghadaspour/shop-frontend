import { apiClient } from "./api/client";

export interface CategoryNode {
  id: number;
  code: string;
  name: string;
  url: string | null;
  onlineCategoryImage: string | null;
  iconName: string | null;
  children?: CategoryNode[];
}

interface CategoriesResponse {
  success: boolean;
  data: CategoryNode[];
}

export async function getCategories(): Promise<CategoryNode[]> {
  const response = await apiClient.get<CategoriesResponse>("/categories");

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("پاسخ دسته‌بندی‌ها معتبر نیست.");
  }

  return response.data.data;
}
