import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ShoppingCart,
  UserRound,
  LogOut,
  Search,
  ChevronDown,
  Home,
  LayoutGrid,
  ShoppingBag,
  X,
  ClipboardList,
  LayoutDashboard,
  PhoneCall,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";
import { useSelectedBranchId } from "@/hooks/useSelectedBranchId";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "صفحه اصلی", end: true },
  { to: "/categories", label: "دسته‌بندی‌ها" },
  { to: "/products", label: "محصولات" },
  { to: "/about-us", label: "درباره ما" },
  { to: "/contact", label: "تماس با ما" },
];

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const currentSearch = searchParams.get("search") ?? "";
  const [search, setSearch] = useState(currentSearch);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setSearch(currentSearch);
  }, [currentSearch]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const authKind = useAuthStore((state) => state.authKind);
  const userId = useAuthStore((state) => state.user?.RowID);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const logout = useAuthStore((state) => state.logout);

  const cart = useCartStore((state) => state.cart);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const resetCart = useCartStore((state) => state.reset);
  const selectedBranchId = useSelectedBranchId();

  useEffect(() => {
    if (!isInitialized) return;

    if (!isAuthenticated) {
      resetCart();
      return;
    }

    void fetchCart();
  }, [isInitialized, isAuthenticated, authKind, userId, fetchCart, resetCart, selectedBranchId]);

  async function handleLogout() {
    try {
      await logout();
      resetCart();
      navigate("/");
    } catch {
      // خطای خروج را در صورت نیاز مدیریت کن.
    }
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = search.trim();
    if (!query) {
      navigate("/products");
      return;
    }
    navigate(`/products?search=${encodeURIComponent(query)}`);
  }

  function handleCartNavigation(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!isInitialized) {
      event.preventDefault();
      return;
    }

    if (!isAuthenticated) {
      event.preventDefault();
      toast.warning("برای مشاهده سبد خرید و ثبت سفارش، ابتدا وارد حساب کاربری شوید.");
      navigate("/auth/login?returnTo=" + encodeURIComponent("/cart"));
    }
  }

  const cartQuantity = cart?.itemsCount ?? 0;
  const userName = user?.RowName?.trim() || "حساب کاربری";
  const userInitial = userName.charAt(0);

  const mobileNavItems = [
    { to: "/categories", label: "دسته‌بندی", icon: LayoutGrid },
    { to: "/", label: "خانه", icon: Home, end: true },
    { to: "/cart", label: "سبد خرید", icon: ShoppingBag, badge: cartQuantity },
    {
      to: !isAuthenticated
        ? "/auth/login"
        : authKind === "admin"
          ? "/admin"
          : "/profile",
      label: !isAuthenticated
        ? "ورود"
        : authKind === "admin"
          ? "مدیریت"
          : "حساب من",
      icon: authKind === "admin" ? LayoutDashboard : UserRound,
      end: !isAuthenticated ? false : authKind === "admin" ? undefined : true,
    },
  ];

  return (
    <>
      {/* نوار اطلاع‌رسانی بالای هدر */}
      <div className="brand-gradient hidden text-white md:block">
        <div className="store-container flex h-9 items-center justify-between text-[11px] font-medium">
          <div className="flex items-center gap-2 text-white/90">
            <Sparkles className="size-3.5 text-amber-300" />
            <span>ارسال سریع به سراسر کشور · پرداخت امن · ضمانت اصالت کالا</span>
          </div>
          <Link
            to="/contact"
            className="flex items-center gap-1.5 text-white/85 transition hover:text-white"
          >
            <PhoneCall className="size-3.5" />
            <span>پشتیبانی ۷ روز هفته</span>
          </Link>
        </div>
      </div>

      <header
        dir="rtl"
        className={cn(
          "sticky inset-x-0 top-0 z-40 border-b border-border/70 glass-bar transition-shadow duration-300",
          scrolled ? "shadow-[0_10px_40px_-12px_rgba(15,28,63,0.16)]" : "shadow-none",
        )}
      >
        <div className="store-container">
          <div className="flex items-center gap-3 py-2.5 sm:gap-5 lg:gap-8 lg:py-3">
            {/* لوگو */}
            <Link
              to="/"
              aria-label="صفحه اصلی آدینامارکت"
              className="group flex shrink-0 items-center gap-2.5"
            >
              <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-border transition duration-300 group-hover:shadow-md sm:size-12">
                <img
                  src="/adinaLogo.png"
                  alt="لوگوی آدینامارکت"
                  className="size-full object-contain p-0.5 transition-transform duration-300 group-hover:scale-105"
                />
              </span>

              <span className="hidden flex-col leading-tight sm:flex">
                <span className="text-lg font-black tracking-tight text-foreground">
                  آدینا<span className="text-primary">مارکت</span>
                </span>
                <span className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                  خرید آسان، مطمئن و سریع
                </span>
              </span>
            </Link>

            {/* سرچ دسکتاپ */}
            <form
              onSubmit={handleSearch}
              role="search"
              className="group hidden h-12 min-w-0 max-w-[680px] flex-1 items-center rounded-2xl border border-border/80 bg-card px-2 shadow-[inset_0_1px_2px_rgba(15,28,63,0.03)] transition focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 md:flex"
            >
              <Button
                variant="ghost"
                type="button"
                onClick={() => navigate("/categories")}
                className="hidden h-8 shrink-0 items-center gap-1.5 rounded-xl border-l border-border/80 pl-3 pr-2 text-xs font-semibold text-muted-foreground transition hover:bg-transparent hover:text-primary lg:flex"
              >
                <LayoutGrid className="size-3.5" />
                همه دسته‌ها
                <ChevronDown className="size-3.5" />
              </Button>

              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="نام یا کد محصول را جستجو کنید..."
                aria-label="جستجوی محصولات"
                className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-4 text-sm shadow-none outline-none focus-visible:ring-0"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="پاک کردن جستجو"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
              <Button
                type="submit"
                aria-label="جستجو"
                className="h-9 shrink-0 rounded-xl px-3.5 sm:px-4"
              >
                <Search className="size-4" />
                <span className="hidden lg:inline">جستجو</span>
              </Button>
            </form>

            {/* اکشن‌ها */}
            <div className="mr-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
              {!isInitialized ? (
                <div className="size-10 animate-pulse rounded-xl bg-muted" />
              ) : isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="منوی حساب کاربری"
                    className="flex h-11 items-center gap-2 rounded-2xl border border-transparent px-2 text-sm transition outline-none hover:border-border hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/30 data-open:border-border data-open:bg-card"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-black text-primary-foreground shadow-sm shadow-primary/25">
                      {userInitial || <UserRound className="size-4" />}
                    </span>
                    <span className="hidden min-w-0 flex-col items-start text-right leading-tight lg:flex">
                      <span className="max-w-28 truncate text-xs font-bold text-foreground">
                        {userName}
                      </span>
                      <span className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                        {authKind === "admin" ? "مدیر فروشگاه" : "حساب کاربری"}
                      </span>
                    </span>
                    <ChevronDown className="hidden size-4 text-muted-foreground lg:block" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-56 rounded-2xl p-1.5 shadow-soft">
                    <div className="truncate px-2.5 py-2 text-[11px] font-semibold text-muted-foreground">
                      خوش آمدید، {userName}
                    </div>
                    <DropdownMenuSeparator />
                    {authKind === "admin" && (
                      <DropdownMenuItem
                        onClick={() => navigate("/admin")}
                        className="gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold"
                      >
                        <LayoutDashboard className="size-4 text-primary" />
                        پنل مدیریت
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => navigate("/profile")}
                      className="gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium"
                    >
                      <UserRound className="size-4 text-muted-foreground" />
                      حساب کاربری
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate("/orders")}
                      className="gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium"
                    >
                      <ClipboardList className="size-4 text-muted-foreground" />
                      سفارش‌های من
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => void handleLogout()}
                      className="gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold"
                    >
                      <LogOut className="size-4" />
                      خروج از حساب
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  to="/auth/login"
                  className="flex h-11 items-center gap-2 rounded-2xl border border-border bg-card px-3 text-xs font-bold text-foreground shadow-xs transition hover:border-primary/40 hover:text-primary sm:px-4 sm:text-sm"
                >
                  <UserRound className="size-4" />
                  <span className="hidden sm:inline">ورود / ثبت‌نام</span>
                  <span className="sm:hidden">ورود</span>
                </Link>
              )}

              <Link
                to="/cart"
                onClick={handleCartNavigation}
                aria-label={`سبد خرید، ${cartQuantity} محصول`}
                className="group relative flex h-11 items-center gap-2 rounded-2xl border border-transparent px-2.5 text-muted-foreground transition hover:border-border hover:bg-card hover:text-primary"
              >
                <span className="relative flex size-9 items-center justify-center">
                  <ShoppingCart className="size-[22px]" />
                  {cartQuantity > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-black text-white ring-2 ring-background">
                      {cartQuantity > 99 ? "99+" : cartQuantity.toLocaleString("fa-IR")}
                    </span>
                  )}
                </span>
                <span className="hidden flex-col items-start leading-tight lg:flex">
                  <span className="text-[10px] font-medium text-muted-foreground">سبد خرید</span>
                  <span className="text-xs font-bold text-foreground">
                    {cartQuantity > 0
                      ? `${cartQuantity.toLocaleString("fa-IR")} کالا`
                      : "خالی"}
                  </span>
                </span>
              </Link>
            </div>
          </div>

          {/* سرچ موبایل */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="flex h-11 items-center gap-1 rounded-2xl border border-border/80 bg-card px-2 shadow-xs transition focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 md:hidden"
          >
            <Search className="ms-1.5 size-4 shrink-0 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی محصول..."
              aria-label="جستجوی محصولات"
              className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-2 text-sm shadow-none outline-none focus-visible:ring-0"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="پاک کردن جستجو"
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground"
              >
                <X className="size-4" />
              </button>
            )}
            <Button type="submit" size="sm" className="h-8 shrink-0 rounded-xl px-3 text-xs">
              جستجو
            </Button>
          </form>

          {/* منوی افقی دسکتاپ */}
          <nav
            aria-label="منوی اصلی"
            className="mt-1 hidden items-center gap-1 border-t border-border/50 py-1 md:flex"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "relative flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-semibold transition-colors",
                    isActive
                      ? "bg-primary/8 text-primary"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to="/faq"
              className={cn(
                "mr-auto flex h-9 items-center gap-2 rounded-xl px-3.5 text-[13px] font-semibold transition-colors",
                location.pathname === "/faq"
                  ? "bg-primary/8 text-primary"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <span className="flex size-5 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <Sparkles className="size-3" />
              </span>
              سؤالات متداول
            </Link>
          </nav>
        </div>
      </header>

      {/* نوار ناوبری پایین موبایل */}
      <nav
        dir="rtl"
        aria-label="ناوبری اصلی موبایل"
        className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="glass-bar mx-auto grid h-[var(--mobile-nav-height)] max-w-md grid-cols-4 items-center rounded-[1.6rem] border border-border/80 px-1.5 shadow-[0_18px_50px_-12px_rgba(15,28,63,0.28)]">
          {mobileNavItems.map(({ to, label, icon: Icon, badge, end }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              onClick={to === "/cart" ? handleCartNavigation : undefined}
              className={({ isActive }) =>
                cn(
                  "group relative flex h-[3.3rem] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-semibold transition-all duration-200",
                  isActive
                    ? "bg-primary/8 text-primary"
                    : "text-muted-foreground hover:text-primary",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative flex items-center justify-center">
                    <Icon
                      className={cn(
                        "size-[21px] transition-transform duration-200",
                        isActive && "scale-105",
                      )}
                      strokeWidth={isActive ? 2.4 : 1.9}
                    />
                    {!!badge && badge > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-black text-white ring-2 ring-background">
                        {badge > 99 ? "99+" : badge.toLocaleString("fa-IR")}
                      </span>
                    )}
                  </span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
