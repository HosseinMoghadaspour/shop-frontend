import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ClipboardList, MapPin, Plus, UserRound } from "lucide-react";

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
import {
  getMyProfile,
  updateMyProfile,
  type CustomerProfile,
} from "@/services/profile.api";
import { AddressForm } from "@/features/addresses/components/AddressForm";
import { OrdersList } from "@/features/orders/components/OrdersList";

type ProfileSection = "account" | "addresses" | "orders";

const sections: Array<{
  id: ProfileSection;
  label: string;
  icon: typeof UserRound;
}> = [
  { id: "account", label: "اطلاعات حساب", icon: UserRound },
  { id: "addresses", label: "آدرس‌های من", icon: MapPin },
  { id: "orders", label: "سفارش‌های من", icon: ClipboardList },
];

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);

  const [activeSection, setActiveSection] = useState<ProfileSection>("account");
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [profileForm, setProfileForm] = useState({
    RowName: "",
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
          RowName: result.fullName || "",
          phoneNumber: result.phoneNumber || "",
          email: result.email || "",
          nationalCode: result.nationalCode || "",
        });
      })
      .catch((error) => {
        if (mounted)
          setProfileError(
            error instanceof Error
              ? error.message
              : "دریافت اطلاعات حساب انجام نشد.",
          );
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
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "ذخیره اطلاعات حساب انجام نشد.",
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

  return (
    <section className="store-container py-7 sm:py-10">
      <div className="mb-6">
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
          حساب کاربری
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          مدیریت اطلاعات حساب، آدرس‌ها و سفارش‌های شما
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="h-fit border border-slate-100 shadow-[0_12px_36px_rgba(20,32,68,0.04)]">
          <CardContent className="space-y-5">
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <UserRound className="size-6" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-bold">{fullName}</p>
                <p
                  className="mt-1 truncate text-sm text-muted-foreground"
                  dir="ltr"
                >
                  {mobile || "—"}
                </p>
              </div>
            </div>

            <nav className="space-y-2" aria-label="بخش‌های حساب کاربری">
              {sections.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition",
                      isActive
                        ? "border-primary/20 bg-primary/5 text-primary"
                        : "border-transparent bg-transparent text-slate-600 hover:bg-muted",
                    )}
                  >
                    <Icon className="size-4" />
                    {section.label}
                  </button>
                );
              })}
            </nav>
          </CardContent>
        </Card>

        <Card className="border border-blue-950/5 lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  {activeSection === "account" && (
                    <>
                      <UserRound className="h-5 w-5" />
                      اطلاعات حساب
                    </>
                  )}
                  {activeSection === "addresses" && (
                    <>
                      <MapPin className="h-5 w-5" />
                      آدرس‌های من
                    </>
                  )}
                  {activeSection === "orders" && (
                    <>
                      <ClipboardList className="h-5 w-5" />
                      سفارش‌های من
                    </>
                  )}
                </CardTitle>
                <CardDescription className="mt-1">
                  {activeSection === "account" &&
                    "اطلاعات شخصی خود را مشاهده و ویرایش کنید."}
                  {activeSection === "addresses" &&
                    "آدرس‌های ثبت‌شده شما در این بخش نمایش داده می‌شوند."}
                  {activeSection === "orders" &&
                    "سفارش‌های ثبت‌شده و وضعیت آن‌ها را در همین صفحه ببینید."}
                </CardDescription>
              </div>

              {activeSection === "addresses" && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setIsAddressDialogOpen(true)}
                >
                  <Plus className="ml-1 size-4" />
                  افزودن آدرس
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent>
            {activeSection === "account" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="account-full-name">نام و نام خانوادگی</Label>
                  <Input
                    id="account-full-name"
                    value={profileForm.RowName}
                    onChange={(event) =>
                      setProfileForm((current) => ({
                        ...current,
                        fullName: event.target.value,
                      }))
                    }
                    placeholder="نام و نام خانوادگی"
                  />
                </div>
                <div className="space-y-2">
                  <Label>شماره موبایل تأییدشده</Label>
                  <Input value={mobile} readOnly dir="ltr" />
                  <p className="text-xs text-muted-foreground">
                    برای تغییر شماره موبایل، باید دوباره آن را تأیید کنید.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-phone">تلفن ثابت (اختیاری)</Label>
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
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-email">ایمیل (اختیاری)</Label>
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
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-national-code">
                    کد ملی (اختیاری)
                  </Label>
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
                  />
                </div>
                {profileError && (
                  <p className="text-sm text-destructive">{profileError}</p>
                )}
                {profileMessage && (
                  <p className="text-sm text-blue-700">{profileMessage}</p>
                )}
                <Button
                  className="w-full"
                  onClick={() => void handleSaveProfile()}
                  disabled={isSavingProfile || !profileForm.RowName.trim()}
                >
                  {isSavingProfile ? "در حال ذخیره..." : "ذخیره اطلاعات حساب"}
                </Button>
              </div>
            )}

            {activeSection === "addresses" && (
              <div className="space-y-4">
                {addressesQuery.isLoading && (
                  <div
                    className="space-y-3 rounded-lg border p-5"
                    aria-label="در حال دریافت آدرس‌ها"
                  >
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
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

                {addressesQuery.isSuccess &&
                  addressesQuery.data.length === 0 && (
                    <div className="rounded-lg border p-6 text-center">
                      <MapPin className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
                      <p className="font-medium">هنوز آدرسی ثبت نشده است.</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        با دکمه «افزودن آدرس» می‌توانید آدرس تحویل جدید ثبت
                        کنید.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => setIsAddressDialogOpen(true)}
                      >
                        <Plus className="ml-1 size-4" />
                        افزودن آدرس
                      </Button>
                    </div>
                  )}

                {addressesQuery.isSuccess && addressesQuery.data.length > 0 && (
                  <div className="space-y-4">
                    {addressesQuery.data.map((address) => (
                      <div key={address.id} className="rounded-xl border p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="font-medium">
                            <span className="text-muted-foreground">
                              نام گیرنده:
                            </span>{" "}
                            {address.recipient.name || "تحویل گیرنده"}
                          </div>
                          {address.isActive && (
                            <Badge
                              variant="secondary"
                              className="bg-blue-50 text-blue-700 hover:bg-blue-50"
                            >
                              فعال
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">
                              محدوده:
                            </span>{" "}
                            {address.province?.name || "-"}
                            {" / "}
                            {address.county?.name || "-"}
                            {" / "}
                            {address.city?.name || "-"}
                          </div>
                          <div>
                            <span className="text-muted-foreground">آدرس:</span>{" "}
                            {address.address || "-"}
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              کد پستی:
                            </span>{" "}
                            {address.postalCode || "-"}
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              موبایل:
                            </span>{" "}
                            <span dir="ltr">
                              {address.recipient.mobile || "-"}
                            </span>
                          </div>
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
        <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>افزودن آدرس جدید</DialogTitle>
            <DialogDescription>
              اطلاعات گیرنده و نشانی تحویل را وارد کنید. پس از ثبت، آدرس در همین
              صفحه نمایش داده می‌شود.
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
