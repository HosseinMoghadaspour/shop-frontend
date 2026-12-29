import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ClipboardList,
  MapPin,
  Plus,
  UserRound,
  Phone,
  Mail,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  ShieldCheck,
  Home,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { getMyAddresses } from "@/services/addresses.api";
import { getMyProfile, updateMyProfile, type CustomerProfile } from "@/services/profile.api";
import { AddressForm } from "@/features/addresses/components/AddressForm";
import { OrdersList } from "@/features/orders/components/OrdersList";

type ProfileSection = "account" | "addresses" | "orders";

const sections: Array<{
  id: ProfileSection;
  label: string;
  description: string;
  icon: typeof UserRound;
}> = [
  { id: "account", label: "اطلاعات حساب", description: "مشخصات شخصی", icon: UserRound },
  { id: "addresses", label: "آدرس‌های من", description: "نشانی‌های تحویل", icon: MapPin },
  { id: "orders", label: "سفارش‌های من", description: "پیگیری خریدها", icon: ClipboardList },
];

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);

  const [activeSection, setActiveSection] = useState<ProfileSection>("account");
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    nationalCode: "",
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  const addressesQuery = useQuery({
    queryKey: ["addresses"],
    queryFn: getMyAddresses,
  });

  useEffect(() => {
    let mounted = true;
    void getMyProfile()
      .then((result) => {
        if (!mounted) return;
        setProfile(result);
        setProfileForm({
          fullName: result.fullName || "",
          phoneNumber: result.phoneNumber || "",
          email: result.email || "",
          nationalCode: result.nationalCode || "",
        });
      })
      .catch((error) => {
        if (mounted)
          setProfileError(
            error instanceof Error ? error.message : "دریافت اطلاعات حساب انجام نشد.",
          );
      })
      .finally(() => {
        if (mounted) setIsProfileLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    setProfileError(null);
    setProfileMessage(null);
    try {
      const result = await updateMyProfile(profileForm);
      setProfile(result);
      setProfileMessage("اطلاعات حساب با موفقیت ذخیره شد.");
      toast.success("اطلاعات حساب ذخیره شد.");
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "ذخیره اطلاعات حساب انجام نشد.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const fullName = profile?.fullName?.trim() || user?.RowName || "کاربر گرامی";
  const mobile =
    profile?.mobile ||
    user?.MobileNumber ||
    user?.MobileForSMS ||
    user?.Mobile ||
    "";
  const initial = fullName.trim().charAt(0) || "ک";

  return (
    <section className="pb-4">
      {/* هدر */}
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.07] px-3 py-1 text-[11px] font-bold text-primary">
          <Sparkles className="size-3.5" />
          حساب من
        </span>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">حساب کاربری</h1>
        <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
          اطلاعات حساب، آدرس‌ها و سفارش‌های خود را در یک‌جا مدیریت کنید.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[286px_minmax(0,1fr)]">
        {/* سایدبار حساب */}
        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="surface-card overflow-hidden rounded-3xl">
            <div className="brand-gradient relative px-5 pb-10 pt-6 text-white">
              <div className="pointer-events-none absolute -left-8 -top-10 size-32 rounded-full border-[20px] border-white/10" />
              <div className="relative flex items-center gap-3">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-black text-white ring-1 ring-white/25 backdrop-blur">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold">{fullName}</p>
                  <p className="mt-1 truncate text-[11px] text-blue-100/80" dir="ltr">
                    {mobile || "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="-mt-5 px-4 pb-4">
              <nav
                className="relative grid grid-cols-3 gap-1 rounded-2xl border border-border/70 bg-card p-1.5 shadow-sm lg:grid-cols-1"
                aria-label="بخش‌های حساب کاربری"
              >
                {sections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;

                  return (
                    <button
                      key={section.id}
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setActiveSection(section.id)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-bold transition lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:py-3 lg:text-xs",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="lg:hidden">{section.label.split(" ")[0]}</span>
                      <span className="hidden min-w-0 flex-1 text-right lg:block">
                        <span className="block">{section.label}</span>
                        <span
                          className={cn(
                            "mt-0.5 block text-[10px] font-medium",
                            isActive ? "text-primary-foreground/75" : "text-muted-foreground/80",
                          )}
                        >
                          {section.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          <div className="hidden rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-4 lg:block">
            <p className="flex items-center gap-2 text-xs font-extrabold text-emerald-800">
              <ShieldCheck className="size-4" />
              حساب شما امن است
            </p>
            <p className="mt-1.5 text-[11px] leading-6 text-emerald-700/80">
              اطلاعات شخصی شما فقط برای پردازش سفارش‌ها استفاده می‌شود.
            </p>
          </div>
        </div>

        {/* محتوای بخش */}
        <Card className="min-w-0 rounded-3xl border-border/70 shadow-card">
          <CardHeader className="border-b border-border/70 bg-gradient-to-l from-primary/[0.035] to-transparent">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  {activeSection === "account" && <UserRound className="size-5" />}
                  {activeSection === "addresses" && <MapPin className="size-5" />}
                  {activeSection === "orders" && <ClipboardList className="size-5" />}
                </span>
                <div>
                  <CardTitle className="text-base font-extrabold">
                    {activeSection === "account" && "اطلاعات حساب"}
                    {activeSection === "addresses" && "آدرس‌های من"}
                    {activeSection === "orders" && "سفارش‌های من"}
                  </CardTitle>
                  <CardDescription className="mt-1 text-xs leading-6">
                    {activeSection === "account" && "اطلاعات شخصی خود را مشاهده و ویرایش کنید."}
                    {activeSection === "addresses" &&
                      "آدرس‌های ثبت‌شده شما برای تحویل سفارش‌ها."}
                    {activeSection === "orders" &&
                      "سفارش‌های ثبت‌شده و وضعیت آن‌ها را در همین صفحه ببینید."}
                  </CardDescription>
                </div>
              </div>

              {activeSection === "addresses" && (
                <Button
                  type="button"
                  size="sm"
                  className="rounded-xl text-xs font-bold"
                  onClick={() => setIsAddressDialogOpen(true)}
                >
                  <Plus className="me-1.5 size-4" />
                  افزودن آدرس
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="pt-5 sm:pt-6">
            {activeSection === "account" && (
              <div className="space-y-5">
                {isProfileLoading ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full rounded-xl" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="account-full-name">نام و نام خانوادگی</Label>
                        <div className="relative">
                          <UserRound className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="account-full-name"
                            value={profileForm.fullName}
                            onChange={(event) =>
                              setProfileForm((current) => ({
                                ...current,
                                fullName: event.target.value,
                              }))
                            }
                            placeholder="نام و نام خانوادگی"
                            className="pr-9"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>شماره موبایل تأییدشده</Label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            value={mobile}
                            readOnly
                            dir="ltr"
                            className="bg-muted/50 pr-9 text-left"
                          />
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          برای تغییر شماره موبایل، باید دوباره آن را تأیید کنید.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="account-phone">
                          تلفن ثابت <span className="font-normal text-muted-foreground">(اختیاری)</span>
                        </Label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="account-phone"
                            value={profileForm.phoneNumber}
                            onChange={(event) =>
                              setProfileForm((current) => ({
                                ...current,
                                phoneNumber: event.target.value,
                              }))
                            }
                            dir="ltr"
                            placeholder="021..."
                            className="pr-9 text-left"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="account-email">
                          ایمیل <span className="font-normal text-muted-foreground">(اختیاری)</span>
                        </Label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="account-email"
                            type="email"
                            value={profileForm.email}
                            onChange={(event) =>
                              setProfileForm((current) => ({
                                ...current,
                                email: event.target.value,
                              }))
                            }
                            dir="ltr"
                            placeholder="name@example.com"
                            className="pr-9 text-left"
                          />
                        </div>
                      </div>
                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="account-national-code">
                          کد ملی <span className="font-normal text-muted-foreground">(اختیاری)</span>
                        </Label>
                        <div className="relative">
                          <CreditCard className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="account-national-code"
                            value={profileForm.nationalCode}
                            onChange={(event) =>
                              setProfileForm((current) => ({
                                ...current,
                                nationalCode: event.target.value,
                              }))
                            }
                            dir="ltr"
                            maxLength={10}
                            className="pr-9 text-left"
                          />
                        </div>
                      </div>
                    </div>

                    {profileError && (
                      <p className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
                        <AlertCircle className="size-4 shrink-0" />
                        {profileError}
                      </p>
                    )}
                    {profileMessage && (
                      <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="size-4 shrink-0" />
                        {profileMessage}
                      </p>
                    )}

                    <div className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[11px] leading-6 text-muted-foreground">
                        اطلاعات شما فقط برای بهبود تجربه خرید و هماهنگی سفارش‌ها استفاده می‌شود.
                      </p>
                      <Button
                        className="h-11 rounded-2xl px-6 text-sm font-extrabold shadow-md shadow-primary/20"
                        onClick={() => void handleSaveProfile()}
                        disabled={isSavingProfile || profileForm.fullName.trim().length < 3}
                      >
                        {isSavingProfile ? (
                          <Loader2 className="me-2 size-4 animate-spin" />
                        ) : (
                          <Save className="me-2 size-4" />
                        )}
                        {isSavingProfile ? "در حال ذخیره..." : "ذخیره اطلاعات"}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeSection === "addresses" && (
              <div className="space-y-4">
                {addressesQuery.isLoading && (
                  <div className="grid gap-3 sm:grid-cols-2" aria-label="در حال دریافت آدرس‌ها">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="space-y-3 rounded-2xl border border-border/70 p-4">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                      </div>
                    ))}
                  </div>
                )}

                {addressesQuery.isError && (
                  <Alert variant="destructive">
                    <AlertDescription>
                      {addressesQuery.error instanceof Error
                        ? addressesQuery.error.message
                        : "دریافت آدرس‌ها با خطا مواجه شد."}
                    </AlertDescription>
                  </Alert>
                )}

                {addressesQuery.isSuccess && addressesQuery.data.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center">
                    <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/[0.07] text-primary">
                      <MapPin className="size-7" />
                    </span>
                    <p className="mt-4 font-extrabold text-foreground">هنوز آدرسی ثبت نشده است.</p>
                    <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                      با دکمه «افزودن آدرس» می‌توانید آدرس تحویل جدید ثبت کنید.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      className="mt-4 rounded-xl"
                      onClick={() => setIsAddressDialogOpen(true)}
                    >
                      <Plus className="me-1.5 size-4" />
                      افزودن آدرس
                    </Button>
                  </div>
                )}

                {addressesQuery.isSuccess && addressesQuery.data.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {addressesQuery.data.map((address) => (
                      <div
                        key={address.id}
                        className="group relative flex flex-col rounded-2xl border border-border/70 bg-background/50 p-4 transition-all hover:border-primary/25 hover:bg-card hover:shadow-card"
                      >
                        <div className="mb-3 flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/[0.08] text-primary">
                              <Home className="size-4" />
                            </span>
                            <div>
                              <p className="text-sm font-extrabold text-foreground">
                                {address.recipient.name || "تحویل‌گیرنده"}
                              </p>
                              <p className="mt-0.5 text-[11px] text-muted-foreground" dir="ltr">
                                {address.recipient.mobile || "—"}
                              </p>
                            </div>
                          </div>
                          {address.isActive && (
                            <Badge
                              variant="secondary"
                              className="rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700 hover:bg-emerald-50"
                            >
                              فعال
                            </Badge>
                          )}
                        </div>

                        <p className="text-xs font-semibold text-foreground/80">
                          {address.province?.name || "-"} / {address.county?.name || "-"} /{" "}
                          {address.city?.name || "-"}
                        </p>
                        <p className="mt-2 flex-1 text-xs leading-6 text-muted-foreground">
                          {address.address || "-"}
                        </p>
                        <div className="mt-3 flex items-center justify-between border-t border-dashed border-border pt-2.5 text-[11px] text-muted-foreground">
                          <span>
                            کد پستی: <span dir="ltr">{address.postalCode || "-"}</span>
                          </span>
                          <MapPin className="size-3.5 text-primary/50" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSection === "orders" && <OrdersList />}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
        <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">افزودن آدرس جدید</DialogTitle>
            <DialogDescription>
              اطلاعات گیرنده و نشانی تحویل را وارد کنید. پس از ثبت، آدرس در همین صفحه
              نمایش داده می‌شود.
            </DialogDescription>
          </DialogHeader>

          <AddressForm
            idPrefix="profile-address"
            submitLabel="ثبت آدرس"
            onSuccess={() => {
              setIsAddressDialogOpen(false);
              toast.success("آدرس جدید با موفقیت ثبت شد.");
            }}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
