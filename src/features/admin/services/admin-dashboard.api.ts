import { apiClient } from "@/services/api/client";

export interface AdminDashboardStats {
  products: { total: number; visible: number; hidden: number };
  categories: { total: number; visible: number; hidden: number };
}

interface DashboardResponse {
  success?: boolean;
  message?: string;
  data?: unknown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function readCount(source: Record<string, unknown>, key: string, section: string): number {
  const value = source[key];
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new Error(`ساختار آمار داشبورد نامعتبر است: فیلد ${section}.${key} دریافت نشد.`);
  }
  return value;
}

function normalizeDashboardStats(payload: unknown): AdminDashboardStats {
  if (!isRecord(payload)) {
    throw new Error("پاسخ آمار داشبورد ساختار معتبری ندارد.");
  }

  // Expected API shape: { success: true, data: { products, categories } }.
  // Also tolerate a direct stats object if an API wrapper unwraps the data.
  const candidate = isRecord(payload.data) ? payload.data : payload;
  const products = candidate.products;
  const categories = candidate.categories;

  if (!isRecord(products) || !isRecord(categories)) {
    throw new Error("اطلاعات کالاها یا دسته‌بندی‌ها در پاسخ داشبورد وجود ندارد.");
  }

  return {
    products: {
      total: readCount(products, "total", "products"),
      visible: readCount(products, "visible", "products"),
      hidden: readCount(products, "hidden", "products"),
    },
    categories: {
      total: readCount(categories, "total", "categories"),
      visible: readCount(categories, "visible", "categories"),
      hidden: readCount(categories, "hidden", "categories"),
    },
  };
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  try {
    const response = await apiClient.get<DashboardResponse>("/admin/dashboard");
    if (response.data?.success === false) {
      throw new Error(response.data.message || "دریافت آمار داشبورد ناموفق بود.");
    }
    return normalizeDashboardStats(response.data);
  } catch (error) {
    if (typeof error === "object" && error !== null && "response" in error) {
      const response = (error as { response?: { data?: { message?: string } } }).response;
      if (response?.data?.message) throw new Error(response.data.message);
    }
    throw new Error(error instanceof Error ? error.message : "دریافت آمار داشبورد ناموفق بود.");
  }
}
