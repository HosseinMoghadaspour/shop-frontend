import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  PackageSearch,
  FolderTree,
  Images,
  Receipt,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  CreditCard,
  Landmark,
  Store,
  ClipboardList,
  Headset,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth.store";
import { getAdminFooter } from "../services/admin-footer.api";

const navigationGroups = [
  {
    label: "نمای کلی",
    items: [
      {
        to: "/admin",
        label: "داشبورد",
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    label: "فروش و سفارش‌ها",
    items: [
      {
        to: "/admin/orders",
        label: "مدیریت سفارش‌ها",
        icon: ClipboardList,
      end: false,
      },
      {
        to: "/admin/order-requests",
        label: "درخواست‌ها و پشتیبانی",
        icon: Headset,
      end: false,
      },
      {
        to: "/admin/payment-receipts",
        label: "رسیدهای پرداخت",
        icon: Receipt,
      end: false,
      },
    ],
  },
  {
    label: "مدیریت فروشگاه",
    items: [
      {
        to: "/admin/products",
        label: "مدیریت کالاها",
        icon: PackageSearch,
      end: false,
      },
      {
        to: "/admin/categories",
        label: "دسته‌بندی‌ها",
        icon: FolderTree,
      end: false,
      },
      {
        to: "/admin/sliders",
        label: "اسلایدرها",
        icon: Images,
      end: false,
      },
      {
        to: "/admin/footer",
        label: "فوتر سایت",
        icon: Images,
      end: false,
      },
    ],
  },
  {
    label: "تنظیمات",
    items: [
      {
        to: "/admin/branches",
        label: "مدیریت شعب",
        icon: Store,
      end: false,
      },
      {
        to: "/admin/payment-methods",
        label: "روش‌های پرداخت",
        icon: CreditCard,
      end: false,
      },
      {
        to: "/admin/bank-accounts",
        label: "حساب‌های بانکی",
        icon: Landmark,
      end: false,
      },
    ],
  },
];

const allNavigationItems = navigationGroups.flatMap((group) => group.items);

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [footer, setFooter] = useState<any>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();

  const logout = useAuthStore((state) => state.logout);
  const currentPage =
    allNavigationItems.find((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to),
    ) ?? allNavigationItems[0];

  useEffect(() => {
    async function fetchFooter() {
      try {
        const data = await getAdminFooter();
        setFooter(data);
      } catch (error) {
        console.error("خطا در دریافت فوتر پنل:", error);
      }
    }

    void fetchFooter();
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    try {
      await logout();
    } finally {
      window.location.assign("/admin/login");
    }
  }

  return (
    <div
      dir="rtl"
      className="admin-shell min-h-screen bg-[#f5f7fc] text-[#142044]"
    >
      {mobileOpen && (
        <button
          type="button"
          aria-label="بستن منو"
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="admin-navigation"
        className={`fixed inset-y-0 right-0 z-50 flex w-[286px] flex-col border-l border-[#e5eaf4] bg-white shadow-[0_0_40px_rgba(20,32,68,0.04)] transition-transform duration-300 ease-out lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-[88px] shrink-0 items-center gap-3 border-b border-[#edf0f7] px-5">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#0033ff] text-white shadow-lg shadow-blue-900/15">
            {footer?.logo ? (
              <img
                src={footer.logo}
                alt="لوگوی فروشگاه"
                className="size-full object-contain p-1"
              />
            ) : (
              <Store className="size-6" />
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate text-[15px] font-black tracking-tight text-[#142044]">
              فروشگاه آدینامارکت
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              سامانه مدیریت فروشگاه
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="mr-auto text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="بستن منو"
          >
            <X className="size-5" />
          </Button>
        </div>

        <div className="px-4 pt-4">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-3 rounded-2xl border border-blue-100 bg-gradient-to-l from-blue-50 to-white px-3.5 py-3 text-sm font-bold text-blue-900 transition hover:border-blue-200 hover:from-blue-100"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0033ff] shadow-sm">
              <Store className="size-[18px]" />
            </span>
            <span>مشاهده فروشگاه</span>
            <ExternalLink className="mr-auto size-4 text-blue-500 transition group-hover:-translate-x-0.5" />
          </Link>
        </div>

        <nav
          aria-label="منوی مدیریت"
          className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 pb-5 pt-6"
        >
          {navigationGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[10px] font-extrabold tracking-[0.08em] text-slate-400">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex min-h-11 items-center gap-3 overflow-hidden rounded-xl px-3 text-[13px] font-semibold transition duration-200 ${
                        isActive
                          ? "bg-[#edf2ff] text-[#0033ff]"
                          : "text-slate-600 hover:bg-slate-50 hover:text-[#142044]"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition ${
                            isActive
                              ? "bg-white text-[#0033ff] shadow-sm"
                              : "text-slate-400 group-hover:text-[#315bff]"
                          }`}
                        >
                          <Icon className="size-[17px]" />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        {isActive && (
                          <span className="absolute inset-y-2 right-0 w-[3px] rounded-l-full bg-[#0033ff]" />
                        )}
                        <ChevronLeft
                          className={`mr-auto size-4 transition ${
                            isActive
                              ? "text-[#0033ff]/60"
                              : "text-slate-300 opacity-0 group-hover:translate-x-[-2px] group-hover:opacity-100"
                          }`}
                        />
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-[#edf0f7] p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-[#f7f9fd] p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#315bff] shadow-sm">
              <ShieldCheck className="size-[18px]" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#142044]">
                دسترسی مدیریت
              </p>
              <p className="mt-1 text-[10px] text-slate-500">
                حساب کاربری مدیر
              </p>
            </div>
            <span className="mr-auto size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
          </div>

          <Button
            type="button"
            variant="ghost"
            disabled={loggingOut}
            className="h-11 w-full justify-start rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
            onClick={() => void handleLogout()}
          >
            <LogOut className="ml-2 size-[17px]" />
            {loggingOut ? "در حال خروج..." : "خروج از حساب"}
          </Button>
        </div>
      </aside>

      <div className="min-h-screen lg:mr-[286px]">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-[#e8edf6] bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="باز کردن منوی مدیریت"
              aria-controls="admin-navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="shrink-0 border-[#e5eaf4] bg-white text-slate-600 shadow-sm lg:hidden"
            >
              <Menu className="size-5" />
            </Button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                <span className="hidden sm:inline">پنل مدیریت</span>
                <ChevronLeft className="hidden size-3 sm:inline" />
                <span className="truncate text-[#315bff]">
                  {currentPage.label}
                </span>
              </div>
              <p className="mt-1 truncate text-sm font-extrabold text-[#142044] sm:text-[15px]">
                {currentPage.label}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              پنل فعال
            </span>
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#e5eaf4] bg-white px-3 text-xs font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#0033ff]"
            >
              <ExternalLink className="size-4" />
              <span className="hidden sm:inline">مشاهده سایت</span>
              <span className="sm:hidden">سایت</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-68px)] w-full max-w-[1680px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
