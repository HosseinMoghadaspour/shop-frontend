import { useQuery } from "@tanstack/react-query";
import { Loader2, MapPin } from "lucide-react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getCitiesByProvince, getProvinces } from "@/services/locations.api";

interface LocationSelectorProps {
  provinceId: number | null;
  cityId: number | null;
  onProvinceChange: (provinceId: number | null) => void;
  onCityChange: (cityId: number | null) => void;
}

export default function LocationSelector({
  provinceId,
  cityId,
  onProvinceChange,
  onCityChange,
}: LocationSelectorProps) {
  const provincesQuery = useQuery({
    queryKey: ["provinces"],
    queryFn: getProvinces,
  });

  const citiesQuery = useQuery({
    queryKey: ["cities", provinceId],
    queryFn: () => getCitiesByProvince(provinceId!),
    enabled: provinceId !== null,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* Province */}
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground">استان</Label>

        <Select
          value={provinceId ? String(provinceId) : ""}
          onValueChange={(value) => {
            if (!value) {
              onProvinceChange(null);
              onCityChange(null);
              return;
            }
            const id = Number(value);
            if (Number.isSafeInteger(id) && id > 0) onProvinceChange(id);
          }}
          disabled={provincesQuery.isLoading}
        >
          <SelectTrigger aria-label="انتخاب استان" className="h-11 w-full rounded-xl bg-card text-sm shadow-xs">
            <SelectValue placeholder="استان را انتخاب کنید" />
          </SelectTrigger>

          <SelectContent>
            {provincesQuery.data?.map((province) => (
              <SelectItem key={province.id} value={String(province.id)}>
                {province.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {provincesQuery.isLoading && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Loader2 className="size-3 animate-spin" />
            در حال دریافت استان‌ها...
          </div>
        )}
        {provincesQuery.isError && (
          <p className="text-[11px] text-destructive">دریافت فهرست استان‌ها ناموفق بود.</p>
        )}
      </div>

      {/* City */}
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground">شهر</Label>

        <Select
          value={cityId ? String(cityId) : ""}
          onValueChange={(value) => {
            if (!value) {
              onCityChange(null);
              return;
            }
            const id = Number(value);
            if (Number.isSafeInteger(id) && id > 0) onCityChange(id);
          }}
          disabled={provinceId === null || citiesQuery.isLoading}
        >
          <SelectTrigger aria-label="انتخاب شهر" className="h-11 w-full rounded-xl bg-card text-sm shadow-xs">
            <SelectValue
              placeholder={provinceId ? "شهر را انتخاب کنید" : "ابتدا استان را انتخاب کنید"}
            />
          </SelectTrigger>

          <SelectContent>
            {citiesQuery.data?.map((city) => (
              <SelectItem key={city.id} value={String(city.id)}>
                {city.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {citiesQuery.isLoading && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Loader2 className="size-3 animate-spin" />
            در حال دریافت شهرها...
          </div>
        )}
        {provinceId !== null && citiesQuery.isSuccess && citiesQuery.data.length === 0 && (
          <p className="flex items-center gap-1.5 text-[11px] text-amber-700">
            <MapPin className="size-3" />
            برای این استان شهری ثبت نشده است.
          </p>
        )}
      </div>
    </div>
  );
}
