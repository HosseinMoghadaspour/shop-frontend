import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store as StoreIcon,
  Truck,
  UserRound,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckoutSteps } from "@/components/layout/CheckoutSteps";
import { formatPrice } from "@/lib/formatter";
import AddressSelector from "../components/AddressSelector";
import { useAddresses } from "@/features/addresses/hooks/useAddresses";
import LocationSelector from "../components/LocationSelector";
import { useCart } from "@/features/cart/hooks/useCart";
import { getMyProfile, updateMyProfile } from "@/services/profile.api";
import { createOrder } from "@/services/orders.api";
import type { OrderDeliveryAddress } from "@/services/orders.api";
import { getPaymentMethods } from "@/services/payment.api";
import { getBranchesByCity } from "@/services/branches.api";
import {
  getSelectedAddressId,
  getSelectedBranchId,
  setSelectedAddressId,
  setSelectedBranchId,
} from "@/lib/store-branch";
import { getApiAssetUrl } from "@/lib/api-url";
import type { PaymentMethod } from "@/services/payment.api";
import { useCartStore } from "@/stores/cart.store";

type ReceiverType = "self" | "other";
type ProfileForm = { fullName: string; phoneNumber: string; email: string; nationalCode: string };

interface CartItem {
  goodId: number | string;
  rowName: string;
  imageUrl?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const resetCart = useCartStore((state) => state.reset);

  const { data: cart, isLoading: cartLoading } = useCart();
  const { data: addresses, isLoading: addressesLoading } = useAddresses();
  const { data: profile, isLoading: profileLoading } = useQuery({ queryKey: ["my-profile"], queryFn: getMyProfile, staleTime: 5 * 60 * 1000 });

  const [selectedAddressId, setSelectedAddressIdState] = useState<number | null>(getSelectedAddressId() ?? null);
  const [selectedBranchId, setSelectedBranchIdState] = useState<number | undefined>(getSelectedBranchId());
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<
    number | null
  >(null);
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(true);

  const [receiverType, setReceiverType] = useState<ReceiverType>("self");
  const [forceNewAddress, setForceNewAddress] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileForm>({ fullName: "", phoneNumber: "", email: "", nationalCode: "" });

  const [form, setForm] = useState<OrderDeliveryAddress>({
    cityId: 0,
    deliverToName: "",
    deliverToMobileNumber: "",
    deliverToPhoneNumber: "",
    Adrs: "",
    PostalCode: "",
    RowDesc: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setProfileForm({
      fullName: profile.fullName || "",
      phoneNumber: profile.phoneNumber || "",
      email: profile.email || "",
      nationalCode: profile.nationalCode || "",
    });
    setForm((current) => ({
      ...current,
      deliverToName: current.deliverToName || profile.fullName || "",
      deliverToMobileNumber: current.deliverToMobileNumber || profile.mobile || "",
      deliverToPhoneNumber: current.deliverToPhoneNumber || profile.phoneNumber || "",
    }));
  }, [profile]);

  useEffect(() => {
    let cancelled = false;
    async function loadPaymentMethods() {
      try {
        const methods = await getPaymentMethods();
        if (cancelled) return;
        setPaymentMethods(methods);
        setSelectedPaymentMethodId(
          (current) => current ?? methods[0]?.rowId ?? null,
        );
      } catch (err) {
        if (!cancelled)
          setError(
            err instanceof Error
              ? err.message
              : "دریافت روش‌های پرداخت انجام نشد.",
          );
      } finally {
        if (!cancelled) setPaymentMethodsLoading(false);
      }
    }
    void loadPaymentMethods();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedAddress = useMemo(() => {
    if (!selectedAddressId || !addresses) {
      return null;
    }

    return (
      addresses.find((address) => address.id === selectedAddressId) ?? null
    );
  }, [addresses, selectedAddressId]);

  const hasProfileChanges = Boolean(
    profile &&
    (
      profileForm.fullName.trim() !== profile.fullName.trim() ||
      profileForm.phoneNumber.trim() !== profile.phoneNumber.trim()
    ),
  );

  const selectableAddresses = useMemo(() => {
    if (receiverType !== "self" || !addresses) return [];
    const mobile = (profile?.mobile ?? "").replace(/\D/g, "");
    return addresses.filter((address) =>
      mobile && (address.recipient.mobile ?? "").replace(/\D/g, "") === mobile,
    );
  }, [receiverType, addresses, profile?.mobile]);

  const branchCityId =
    selectedAddress?.cityId ??
    (selectedAddressId === null && form.cityId > 0 ? form.cityId : undefined);

  const branchesQuery = useQuery({
    queryKey: ["store-branches", branchCityId, selectedAddress?.latitude, selectedAddress?.longitude],
    queryFn: () => getBranchesByCity(branchCityId!, selectedAddress?.latitude != null && selectedAddress.longitude != null ? { latitude: selectedAddress.latitude, longitude: selectedAddress.longitude } : undefined),
    enabled: branchCityId !== undefined,
  });

  useEffect(() => {
    const syncAddress = () => setSelectedAddressIdState(getSelectedAddressId() ?? null);
    window.addEventListener("store-address-change", syncAddress);
    return () => window.removeEventListener("store-address-change", syncAddress);
  }, []);

  useEffect(() => {
    const syncBranch = () => setSelectedBranchIdState(getSelectedBranchId());
    const syncAddress = () => setSelectedAddressIdState(getSelectedAddressId() ?? null);
    window.addEventListener("store-branch-change", syncBranch);
    window.addEventListener("store-address-change", syncAddress);
    return () => {
      window.removeEventListener("store-branch-change", syncBranch);
      window.removeEventListener("store-address-change", syncAddress);
    };
  }, []);

  useEffect(() => {
    if (!branchCityId || !branchesQuery.data) return;
    const branches = branchesQuery.data.data;
    if (!branches.length) {
      setSelectedBranchIdState(undefined);
      setSelectedBranchId(null);
      return;
    }
    if (!branches.some((branch) => branch.id === selectedBranchId)) {
      const preferred = branchesQuery.data.defaultBranchId ?? (selectedAddress?.latitude != null && selectedAddress.longitude != null && branches[0]?.distanceKm != null ? branches[0].id : undefined);
      setSelectedBranchIdState(preferred);
      setSelectedBranchId(preferred ?? null);
    }
  }, [branchCityId, branchesQuery.data, selectedBranchId]);

  const handleSelectAddress = (
    address: NonNullable<typeof addresses>[number],
  ) => {
    setSelectedAddressIdState(address.id);
    setForceNewAddress(false);
    setSelectedAddressId(address.id);
    setSelectedBranchIdState(undefined);
    setSelectedBranchId(null);
    setError(null);

    setProvinceId(address.province?.id ?? null);

    setForm({
      cityId: address.cityId ?? 0,
      deliverToName: address.recipient.name ?? "",
      deliverToMobileNumber: address.recipient.mobile ?? "",
      deliverToPhoneNumber: address.recipient.phone ?? "",
      Adrs: address.address ?? "",
      PostalCode: address.postalCode ?? "",
      RowDesc: "",
    });
  };

  const handleNewAddress = () => {
    setForceNewAddress(true);
    setSelectedAddressIdState(null);
    setSelectedAddressId(null);
    setSelectedBranchIdState(undefined);
    setSelectedBranchId(null);
    setProvinceId(null);
    setError(null);
    setForm({
      cityId: 0,
      deliverToName: receiverType === "self" ? profileForm.fullName : "",
      deliverToMobileNumber: receiverType === "self" ? profile?.mobile ?? "" : "",
      deliverToPhoneNumber: receiverType === "self" ? profileForm.phoneNumber : "",
      Adrs: "",
      PostalCode: "",
      RowDesc: "",
    });
  };

  const handleReceiverTypeChange = (nextType: ReceiverType) => {
    setForceNewAddress(false);
    setReceiverType(nextType);
    setSelectedAddressIdState(null);
    setSelectedAddressId(null);
    setSelectedBranchIdState(undefined);
    setSelectedBranchId(null);
    setProvinceId(null);
    setError(null);
    setForm({
      cityId: 0,
      deliverToName: nextType === "self" ? profileForm.fullName : "",
      deliverToMobileNumber: nextType === "self" ? profile?.mobile ?? "" : "",
      deliverToPhoneNumber: nextType === "self" ? profileForm.phoneNumber : "",
      Adrs: "",
      PostalCode: "",
      RowDesc: "",
    });
  };

  const handleEditSelectedAddress = () => {
    setForceNewAddress(true);
    if (!selectedAddress) return;
    setProvinceId(selectedAddress.province?.id ?? null);
    setForm({
      cityId: selectedAddress.cityId ?? 0,
      deliverToName: selectedAddress.recipient.name ?? "",
      deliverToMobileNumber: selectedAddress.recipient.mobile ?? "",
      deliverToPhoneNumber: selectedAddress.recipient.phone ?? "",
      Adrs: selectedAddress.address ?? "",
      PostalCode: selectedAddress.postalCode ?? "",
      RowDesc: "",
    });
    setSelectedAddressIdState(null);
    setSelectedAddressId(null);
  };

  useEffect(() => {
    if (forceNewAddress || receiverType !== "self" || !profile || addressesLoading || !addresses) return;
    const mobile = (profile.mobile ?? "").replace(/\D/g, "");
    if (!mobile) return;
    const ownAddress = addresses.find((address) =>
      (address.recipient.mobile ?? "").replace(/\D/g, "") === mobile,
    );
    if (selectedAddressId !== null) {
      const selected = addresses.find((address) => address.id === selectedAddressId);
      if (selected && (selected.recipient.mobile ?? "").replace(/\D/g, "") !== mobile) {
        setSelectedAddressIdState(null);
        setSelectedAddressId(null);
      } else {
        return;
      }
    }
    if (ownAddress) {
      handleSelectAddress(ownAddress);
    } else {
      setForm((current) => ({
        ...current,
        deliverToName: profile.fullName,
        deliverToMobileNumber: profile.mobile ?? "",
        deliverToPhoneNumber: profile.phoneNumber,
      }));
    }
  }, [forceNewAddress, receiverType, profile, addresses, addressesLoading, selectedAddressId]);

  const handleChange = (
    field: keyof OrderDeliveryAddress,
    value: string | number,
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (selectedAddressId !== null) {
      setSelectedAddressIdState(null);
      setSelectedAddressId(null);
      setSelectedBranchIdState(undefined);
      setSelectedBranchId(null);
      setProvinceId(null);
    }
  };

  const handleProvinceChange = (value: number | null) => {
    setProvinceId(value);
    setSelectedBranchIdState(undefined);
    setSelectedBranchId(null);
    setForm((prev) => ({
      ...prev,
      cityId: 0,
    }));
  };

  const handleCityChange = (value: number | null) => {
    setSelectedBranchIdState(undefined);
    setSelectedBranchId(null);
    setForm((prev) => ({
      ...prev,
      cityId: value ?? 0,
    }));
  };

  const handleSubmitOrder = async () => {
    setError(null);

    if (profileLoading) {
      setError("لطفاً تا دریافت اطلاعات حساب کاربری صبر کنید.");
      return;
    }
    if (!profile?.mobile) {
      setError("شماره موبایل حساب کاربری معتبر نیست؛ لطفاً دوباره وارد شوید.");
      return;
    }
    if (!profileForm.fullName.trim()) {
      setError("لطفاً نام و نام خانوادگی خود را در اطلاعات حساب وارد کنید.");
      return;
    }

    if (!selectedBranchId) {
      setError("برای شهر این آدرس شعبه فعالی انتخاب نشده است.");
      return;
    }

    if (cartLoading) {
      return;
    }
    if (paymentMethodsLoading) {
      setError("لطفاً تا دریافت روش‌های پرداخت صبر کنید.");
      return;
    }
    if (!selectedPaymentMethodId) {
      setError("لطفاً روش پرداخت را انتخاب کنید.");
      return;
    }

    if (!cart || !cart.items || cart.items.length === 0) {
      setError("سبد خرید شما خالی است.");
      return;
    }

    const orderAddressId =
      receiverType === "self" && selectedAddressId !== null && hasProfileChanges
        ? null
        : selectedAddressId;
    const deliveryForm =
      receiverType === "self" && orderAddressId === null && selectedAddressId !== null
        ? {
            ...form,
            deliverToName: profileForm.fullName.trim(),
            deliverToMobileNumber: profile.mobile ?? form.deliverToMobileNumber,
            deliverToPhoneNumber: profileForm.phoneNumber.trim(),
          }
        : form;

    if (orderAddressId === null) {
      if (!Number.isInteger(provinceId) || Number(provinceId) <= 0) {
        setError("لطفاً استان را انتخاب کنید.");
        return;
      }

      if (!Number.isInteger(form.cityId) || form.cityId <= 0) {
        setError("لطفاً شهر را انتخاب کنید.");
        return;
      }

      if (!deliveryForm.deliverToName.trim()) {
        setError("نام تحویل‌گیرنده را وارد کنید.");
        return;
      }

      if (!deliveryForm.deliverToMobileNumber.trim()) {
        setError("شماره موبایل تحویل‌گیرنده را وارد کنید.");
        return;
      }

      if (!deliveryForm.Adrs.trim()) {
        setError("آدرس را وارد کنید.");
        return;
      }

      if (!deliveryForm.PostalCode?.trim()) {
        setError("کد پستی را وارد کنید.");
        return;
      }
    }

    try {
      setSubmitting(true);
      await updateMyProfile({
        fullName: profileForm.fullName.trim(),
        phoneNumber: profileForm.phoneNumber.trim(),
        email: profileForm.email.trim(),
        nationalCode: profileForm.nationalCode.trim(),
      });
      const storageKey = "checkout:idempotency-key";

      let idempotencyKey = sessionStorage.getItem(storageKey);

      if (!idempotencyKey) {
        idempotencyKey = crypto.randomUUID();

        sessionStorage.setItem(storageKey, idempotencyKey);
      }
      const order = await createOrder(
        {
          branchId: selectedBranchId,
          paymentMethodId: selectedPaymentMethodId,
          deliveryAddress:
            orderAddressId !== null
              ? {
                  addressId: orderAddressId,
                }
              : {
                  cityId: deliveryForm.cityId,
                  deliverToName: deliveryForm.deliverToName.trim(),
                  deliverToMobileNumber: deliveryForm.deliverToMobileNumber.trim(),
                  deliverToPhoneNumber:
                    deliveryForm.deliverToPhoneNumber?.trim() || undefined,
                  Adrs: deliveryForm.Adrs.trim(),
                  PostalCode: deliveryForm.PostalCode?.trim() || undefined,
                  RowDesc: deliveryForm.RowDesc?.trim() || undefined,
                },
        },
        idempotencyKey,
      );

      const orderId = order.orderHId;

      sessionStorage.removeItem("checkout:idempotency-key");
      resetCart();
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      if (orderId) {
        navigate(`/orders/${orderId}`);
        return;
      }

      // اگر هنوز صفحه order detail نداریم
      navigate("/orders");
    } catch (err) {
      console.error("Checkout error:", err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-[68px] w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-48 rounded-3xl" />
            ))}
          </div>
          <Skeleton className="h-[420px] rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="surface-card flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
          <span className="flex size-18 items-center justify-center rounded-3xl bg-primary/[0.07] p-4 text-primary">
            <ShoppingBag className="size-9" />
          </span>
          <h2 className="text-xl font-black text-foreground">سبد خرید شما خالی است</h2>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            برای ادامه خرید ابتدا محصولی به سبد خرید اضافه کنید.
          </p>
          <Button
            onClick={() => navigate("/products")}
            className="mt-2 h-11 rounded-2xl px-6"
          >
            مشاهده محصولات
            <ArrowLeft className="ms-2 size-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl">
      {/* هدر */}
      <div className="mb-5 flex items-start gap-3">
        <Button
          variant="outline"
          size="icon"
          aria-label="بازگشت"
          className="mt-1 shrink-0 rounded-2xl"
          onClick={() => navigate(-1)}
        >
          <ArrowRight className="size-5" />
        </Button>

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.07] px-3 py-1 text-[11px] font-bold text-primary">
            <Sparkles className="size-3.5" />
            مرحله نهایی خرید
          </span>
          <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">تکمیل سفارش</h1>
          <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
            اطلاعات ارسال، شعبه و روش پرداخت را بررسی و سفارش خود را نهایی کنید.
          </p>
        </div>
      </div>

      <CheckoutSteps current={2} />

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-800"
        >
          <AlertTriangle className="mt-1 size-5 shrink-0 text-rose-500" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* ستون اصلی */}
        <div className="min-w-0 space-y-5">
          {/* اطلاعات حساب */}
          <Card className="rounded-3xl border-border/70 shadow-card">
            <CardHeader className="pb-0">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <UserRound className="size-5" />
                </span>
                <div>
                  <CardTitle className="text-base font-extrabold">اطلاعات حساب کاربری</CardTitle>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    برای ثبت سفارش، نام و اطلاعات تماس خود را تکمیل یا اصلاح کنید.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
              {profileLoading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 rounded-2xl" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="profileFullName">نام و نام خانوادگی</Label>
                      <Input
                        id="profileFullName"
                        value={profileForm.fullName}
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
                      <Input
                        value={profile?.mobile ?? ""}
                        readOnly
                        dir="ltr"
                        className="bg-muted/50 text-left"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profilePhone">تلفن ثابت (اختیاری)</Label>
                      <Input
                        id="profilePhone"
                        value={profileForm.phoneNumber}
                        onChange={(event) =>
                          setProfileForm((current) => ({
                            ...current,
                            phoneNumber: event.target.value,
                          }))
                        }
                        dir="ltr"
                        placeholder="021..."
                        className="text-left"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profileEmail">ایمیل (اختیاری)</Label>
                      <Input
                        id="profileEmail"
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
                        className="text-left"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="profileNationalCode">کد ملی (اختیاری)</Label>
                      <Input
                        id="profileNationalCode"
                        value={profileForm.nationalCode}
                        onChange={(event) =>
                          setProfileForm((current) => ({
                            ...current,
                            nationalCode: event.target.value,
                          }))
                        }
                        dir="ltr"
                        maxLength={10}
                        className="text-left"
                      />
                    </div>
                  </div>
                  {(!profileForm.fullName.trim() || !profile?.mobile) && (
                    <p className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
                      <AlertTriangle className="size-4 shrink-0" />
                      تکمیل نام و نام خانوادگی برای ثبت سفارش الزامی است.
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* تحویل‌گیرنده */}
          <Card className="rounded-3xl border-border/70 shadow-card">
            <CardHeader className="pb-0">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <Users className="size-5" />
                </span>
                <div>
                  <CardTitle className="text-base font-extrabold">چه کسی سفارش را تحویل می‌گیرد؟</CardTitle>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    تحویل‌گیرنده را انتخاب کنید تا آدرس‌های مناسب نمایش داده شوند.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 pt-5 sm:grid-cols-2">
              {[
                {
                  type: "self" as const,
                  title: "خودم تحویل می‌گیرم",
                  description: "اطلاعات حساب و آدرس‌های خودم",
                  icon: UserRound,
                },
                {
                  type: "other" as const,
                  title: "شخص دیگری تحویل می‌گیرد",
                  description: "ثبت نام، موبایل و آدرس گیرنده جدید",
                  icon: Users,
                },
              ].map(({ type, title, description, icon: Icon }) => {
                const isActive = receiverType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleReceiverTypeChange(type)}
                    className={`group relative flex items-start gap-3 rounded-2xl border p-4 text-right transition-all ${
                      isActive
                        ? "border-primary bg-primary/[0.05] shadow-sm ring-1 ring-primary/60"
                        : "border-border hover:border-primary/30 hover:bg-muted/40"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-foreground">{title}</span>
                      <span className="mt-1 block text-[11px] leading-5 text-muted-foreground">
                        {description}
                      </span>
                    </span>
                    <span
                      className={`mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        isActive ? "border-primary" : "border-muted-foreground/30"
                      }`}
                    >
                      {isActive && <span className="size-2.5 rounded-full bg-primary" />}
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* انتخاب آدرس */}
          {receiverType === "self" && (
            <AddressSelector
              selectedAddressId={selectedAddressId}
              addresses={selectableAddresses}
              isLoading={addressesLoading}
              onSelect={handleSelectAddress}
              onNewAddress={handleNewAddress}
            />
          )}

          {/* پیش‌نمایش آدرس انتخاب‌شده */}
          {selectedAddress && (
            <Card className="rounded-3xl border-emerald-200 bg-emerald-50/40 shadow-none">
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-extrabold text-foreground">
                          {receiverType === "self" && hasProfileChanges
                            ? profileForm.fullName
                            : selectedAddress.recipient.name}
                        </p>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          آدرس انتخاب‌شده
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
                        {receiverType === "self" && hasProfileChanges
                          ? profile?.mobile
                          : selectedAddress.recipient.mobile}
                      </p>
                      <p className="mt-2 text-xs leading-6 text-foreground/80">
                        {selectedAddress.province?.name}، {selectedAddress.county?.name}،{" "}
                        {selectedAddress.city?.name}
                        {" — "}
                        {selectedAddress.address}
                      </p>
                      {selectedAddress.postalCode && (
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          کد پستی: <span dir="ltr">{selectedAddress.postalCode}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" className="rounded-xl bg-card" onClick={handleEditSelectedAddress}>
                      ویرایش این آدرس
                    </Button>
                    <Button variant="ghost" size="sm" className="rounded-xl" onClick={handleNewAddress}>
                      ثبت آدرس دیگر
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* فرم آدرس جدید */}
          {selectedAddressId === null && (
            <Card className="rounded-3xl border-border/70 shadow-card">
              <CardHeader className="pb-0">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                    <MapPin className="size-5" />
                  </span>
                  <div>
                    <CardTitle className="text-base font-extrabold">
                      {receiverType === "self" ? "آدرس تحویل خودم" : "آدرس گیرنده جدید"}
                    </CardTitle>
                    <p className="mt-1 text-xs leading-6 text-muted-foreground">
                      {receiverType === "self"
                        ? "اطلاعات نشانی جدید خود را کامل کنید."
                        : "نام، شماره تماس و نشانی دقیق گیرنده را وارد کنید."}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 pt-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="deliverToName">نام تحویل‌گیرنده</Label>
                    <Input
                      id="deliverToName"
                      value={form.deliverToName}
                      onChange={(event) => handleChange("deliverToName", event.target.value)}
                      placeholder="نام و نام خانوادگی"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mobile">شماره موبایل</Label>
                    <Input
                      id="mobile"
                      value={form.deliverToMobileNumber}
                      onChange={(event) => handleChange("deliverToMobileNumber", event.target.value)}
                      placeholder="0912..."
                      dir="ltr"
                      className="text-left"
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="phone">
                      تلفن ثابت <span className="font-normal text-muted-foreground">(اختیاری)</span>
                    </Label>
                    <Input
                      id="phone"
                      value={form.deliverToPhoneNumber ?? ""}
                      onChange={(event) => handleChange("deliverToPhoneNumber", event.target.value)}
                      placeholder="021..."
                      dir="ltr"
                      className="text-left"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <LocationSelector
                    provinceId={provinceId}
                    cityId={form.cityId || null}
                    onProvinceChange={handleProvinceChange}
                    onCityChange={handleCityChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">آدرس</Label>
                  <Textarea
                    id="address"
                    value={form.Adrs}
                    onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) =>
                      handleChange("Adrs", event.target.value)
                    }
                    placeholder="خیابان، کوچه، پلاک، واحد..."
                    rows={3}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">کد پستی</Label>
                    <Input
                      id="postalCode"
                      value={form.PostalCode ?? ""}
                      onChange={(event) => handleChange("PostalCode", event.target.value)}
                      placeholder="۱۰ رقم"
                      maxLength={10}
                      dir="ltr"
                      className="text-left"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">
                      توضیحات <span className="font-normal text-muted-foreground">(اختیاری)</span>
                    </Label>
                    <Input
                      id="description"
                      value={form.RowDesc ?? ""}
                      onChange={(event) => handleChange("RowDesc", event.target.value)}
                      placeholder="مثلاً زنگ واحد ۲..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* انتخاب شعبه */}
          <Card className="rounded-3xl border-border/70 shadow-card">
            <CardHeader className="pb-0">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <StoreIcon className="size-5" />
                </span>
                <div>
                  <CardTitle className="text-base font-extrabold">انتخاب شعبه ارسال</CardTitle>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    سفارش شما از شعبه انتخاب‌شده آماده و ارسال می‌شود.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
              <Select
                value={selectedBranchId ? String(selectedBranchId) : ""}
                onValueChange={(value) => {
                  const id = Number(value);
                  setSelectedBranchIdState(id);
                  setSelectedBranchId(id);
                }}
                disabled={branchesQuery.isLoading || !branchesQuery.data?.data.length}
              >
                <SelectTrigger className="h-11 w-full rounded-xl">
                  <SelectValue
                    placeholder={
                      branchesQuery.isLoading ? "در حال دریافت شعب..." : "شعبه را انتخاب کنید"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {branchesQuery.data?.data.map((branch) => (
                    <SelectItem key={branch.id} value={String(branch.id)}>
                      {branch.name}
                      {branch.isDefault ? " (پیشنهادی)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {branchesQuery.isError && (
                <p className="mt-2 text-xs text-destructive">
                  دریافت فهرست شعب با خطا مواجه شد؛ لطفاً دوباره تلاش کنید.
                </p>
              )}
              {branchesQuery.data?.data.length === 0 && (
                <p className="mt-2 rounded-xl bg-destructive/5 px-3 py-2 text-xs text-destructive">
                  برای شهر انتخاب‌شده شعبه فروشگاهی فعالی تعریف نشده است.
                </p>
              )}
            </CardContent>
          </Card>

          {/* روش پرداخت */}
          <Card className="rounded-3xl border-border/70 shadow-card">
            <CardHeader className="pb-0">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <CreditCard className="size-5" />
                </span>
                <div>
                  <CardTitle className="text-base font-extrabold">روش پرداخت</CardTitle>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    روش پرداخت موردنظر خود را انتخاب کنید.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-5">
              {paymentMethodsLoading ? (
                <div className="flex items-center gap-2 rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  در حال دریافت روش‌های پرداخت...
                </div>
              ) : paymentMethods.length === 0 ? (
                <p className="rounded-2xl bg-destructive/5 p-4 text-sm text-destructive">
                  در حال حاضر روش پرداخت فعالی برای فروشگاه تعریف نشده است.
                </p>
              ) : (
                paymentMethods.map((method) => {
                  const isSelected = selectedPaymentMethodId === method.rowId;
                  return (
                    <label
                      key={method.rowId}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                        isSelected
                          ? "border-primary bg-primary/[0.05] ring-1 ring-primary/60"
                          : "border-border hover:border-primary/30 hover:bg-muted/30"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        className="sr-only"
                        value={method.rowId}
                        checked={isSelected}
                        onChange={() => setSelectedPaymentMethodId(method.rowId)}
                        disabled={submitting}
                      />
                      <span
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                          isSelected ? "border-primary" : "border-muted-foreground/35"
                        }`}
                      >
                        {isSelected && <span className="size-2.5 rounded-full bg-primary" />}
                      </span>
                      <span className="flex min-w-0 flex-1 items-start gap-3">
                        <span
                          className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <CreditCard className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-foreground">
                            {method.name}
                          </span>
                          {method.description && (
                            <span className="mt-1 block text-xs leading-6 text-muted-foreground">
                              {method.description}
                            </span>
                          )}
                        </span>
                      </span>
                    </label>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* محصولات سفارش */}
          <Card className="rounded-3xl border-border/70 shadow-card">
            <CardHeader className="pb-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                    <Package className="size-5" />
                  </span>
                  <CardTitle className="text-base font-extrabold">محصولات سفارش</CardTitle>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                  {cart.itemsCount.toLocaleString("fa-IR")} قلم
                </span>
              </div>
            </CardHeader>

            <CardContent className="space-y-3 pt-5">
              {cart.items.map((item: CartItem) => (
                <div
                  key={item.goodId}
                  className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/50 p-2.5 sm:gap-4 sm:p-3"
                >
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/70 sm:size-18">
                    {item.imageUrl ? (
                      <img
                        src={getApiAssetUrl(item.imageUrl)}
                        alt={item.rowName}
                        className="size-full object-contain p-1.5"
                      />
                    ) : (
                      <Package className="size-6 text-muted-foreground/40" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-xs font-bold leading-6 text-foreground sm:text-sm">
                      {item.rowName}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      <span className="rounded-full bg-primary/[0.07] px-2 py-0.5 font-bold text-primary">
                        تعداد: {item.quantity.toLocaleString("fa-IR")}
                      </span>
                      <span>قیمت واحد: {formatPrice(item.unitPrice)}</span>
                    </div>
                  </div>

                  <div className="shrink-0 text-left">
                    <span className="block text-[10px] text-muted-foreground">جمع</span>
                    <span className="mt-0.5 block text-xs font-black text-foreground tabular-nums sm:text-sm">
                      {formatPrice(item.totalPrice)}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* خلاصه سفارش */}
        <div className="lg:sticky lg:top-24">
          <Card className="overflow-hidden rounded-3xl border-border/70 shadow-soft">
            <div className="flex items-center justify-between border-b border-border/70 bg-gradient-to-l from-primary/[0.07] to-transparent px-5 py-4">
              <CardTitle className="text-base font-extrabold">خلاصه سفارش</CardTitle>
              <span className="flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-[10px] font-bold text-primary shadow-xs ring-1 ring-primary/10">
                <ShieldCheck className="size-3.5" />
                پرداخت امن
              </span>
            </div>

            <CardContent className="space-y-4 p-5">
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">تعداد کالا</span>
                  <span className="font-semibold">{cart.totalQuantity.toLocaleString("fa-IR")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">تعداد اقلام</span>
                  <span className="font-semibold">{cart.itemsCount.toLocaleString("fa-IR")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">هزینه ارسال</span>
                  <span className="text-[11px] text-muted-foreground">در مرحله بعد</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-border pt-4">
                <span className="text-sm font-bold text-foreground">مبلغ قابل پرداخت</span>
                <span className="text-lg font-black text-primary tabular-nums">
                  {formatPrice(cart.subtotal)}
                </span>
              </div>

              <Button
                className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20"
                size="lg"
                disabled={
                  submitting ||
                  paymentMethodsLoading ||
                  paymentMethods.length === 0 ||
                  selectedPaymentMethodId === null
                }
                onClick={() => void handleSubmitOrder()}
              >
                {submitting ? (
                  <>
                    <Loader2 className="me-2 h-4 w-4 animate-spin" />
                    در حال ثبت سفارش...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="me-2 h-4 w-4" />
                    ثبت و ادامه پرداخت
                  </>
                )}
              </Button>

              <ul className="space-y-2 border-t border-border/70 pt-4 text-[11px] leading-6 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-3.5 shrink-0 text-emerald-600" />
                  اطلاعات سفارش و آدرس شما به‌صورت امن ثبت می‌شود.
                </li>
                <li className="flex items-center gap-2">
                  <Truck className="size-3.5 shrink-0 text-primary" />
                  هزینه ارسال پس از بررسی شعبه به شما اعلام می‌شود.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
