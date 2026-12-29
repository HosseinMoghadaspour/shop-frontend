import { Check, MapPin, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import type { DeliveryAddress } from "@/services/addresses.api";

interface AddressSelectorProps {
  addresses?: DeliveryAddress[];
  selectedAddressId: number | null;
  isLoading?: boolean;
  onSelect: (address: DeliveryAddress) => void;
  onNewAddress: () => void;
}

export default function AddressSelector({
  addresses,
  selectedAddressId,
  isLoading = false,
  onSelect,
  onNewAddress,
}: AddressSelectorProps) {
  const activeAddresses = addresses?.filter((address) => address.isActive) ?? [];

  return (
    <Card className="rounded-3xl border-border/70 shadow-card">
      <CardHeader className="pb-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
              <MapPin className="size-5" />
            </span>
            <div>
              <CardTitle className="text-base font-extrabold">آدرس تحویل</CardTitle>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">
                یکی از آدرس‌های ثبت‌شده خود را انتخاب کنید.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl text-xs font-bold"
            onClick={onNewAddress}
          >
            <Plus className="me-1.5 h-4 w-4" />
            آدرس جدید
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-5">
        {isLoading ? (
          <>
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </>
        ) : !addresses || activeAddresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/[0.07] text-primary">
              <MapPin className="size-7" />
            </span>

            <p className="mt-4 font-extrabold text-foreground">هنوز آدرسی ثبت نکرده‌اید</p>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
              برای ادامه سفارش، یک آدرس تحویل جدید ثبت کنید.
            </p>

            <Button type="button" className="mt-5 rounded-xl" onClick={onNewAddress}>
              <Plus className="me-2 h-4 w-4" />
              افزودن آدرس
            </Button>
          </div>
        ) : (
          activeAddresses.map((address) => {
            const selected = selectedAddressId === address.id;

            return (
              <button
                key={address.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(address)}
                className={[
                  "group w-full rounded-2xl border p-4 text-right transition-all",
                  selected
                    ? "border-primary bg-primary/[0.04] shadow-sm ring-1 ring-primary/60"
                    : "border-border hover:border-primary/30 hover:bg-muted/30",
                ].join(" ")}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={[
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition",
                      selected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/35",
                    ].join(" ")}
                  >
                    {selected && <Check className="size-3.5" strokeWidth={3} />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="text-sm font-extrabold text-foreground">
                        {address.recipient.name || "تحویل‌گیرنده"}
                      </span>

                      {address.recipient.mobile && (
                        <span className="text-xs text-muted-foreground" dir="ltr">
                          {address.recipient.mobile}
                        </span>
                      )}

                      {selected && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                          انتخاب‌شده
                        </span>
                      )}
                    </div>

                    <div className="mt-2 text-xs leading-6 text-muted-foreground">
                      <p className="font-medium text-foreground/80">
                        {[
                          address.province?.name,
                          address.county?.name,
                          address.city?.name,
                        ]
                          .filter(Boolean)
                          .join("، ")}
                      </p>

                      {address.address && (
                        <p className="mt-1 line-clamp-2">{address.address}</p>
                      )}

                      {address.postalCode && (
                        <p className="mt-1 text-[11px]">
                          کد پستی: <span dir="ltr">{address.postalCode}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
