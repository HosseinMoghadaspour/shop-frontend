import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { LocateFixed, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import "leaflet/dist/leaflet.css";

type LocationPickerProps = {
  latitude: number | null;
  longitude: number | null;
  onChange: (latitude: number, longitude: number) => void;
  loading: boolean;
  onLocate: () => void;
};

const IRAN_CENTER: [number, number] = [32.4279, 53.688];

const deliveryPinIcon = L.divIcon({
  className: "",
  html: '<div style="width:38px;height:38px;border:4px solid #fff;border-radius:50% 50% 50% 0;background:#1d4ed8;transform:rotate(-45deg);box-shadow:0 5px 18px rgba(15,23,42,.28);display:flex;align-items:center;justify-content:center"><span style="width:10px;height:10px;border-radius:50%;background:#fff"></span></div>',
  iconSize: [38, 38],
  iconAnchor: [19, 38],
});

function MapClickHandler({ onChange }: { onChange: (latitude: number, longitude: number) => void }) {
  useMapEvents({
    click(event) {
      onChange(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function MapViewport({ latitude, longitude }: { latitude: number | null; longitude: number | null }) {
  const map = useMap();

  useEffect(() => {
    const hasSelection = latitude !== null && longitude !== null;
    const center: [number, number] = hasSelection ? [latitude, longitude] : IRAN_CENTER;
    map.flyTo(center, hasSelection ? 16 : 5, { duration: 0.7 });
  }, [latitude, longitude, map]);

  return null;
}

export default function LocationPicker({ latitude, longitude, onChange, loading, onLocate }: LocationPickerProps) {
  const hasSelection = latitude !== null && longitude !== null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
            <MapPin className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-foreground">
              موقعیت تحویل روی نقشه <span className="mr-1 text-xs font-medium text-muted-foreground">(اختیاری)</span>
            </h2>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">روی نقشه محل تحویل را لمس کنید یا نشانگر را جابه‌جا کنید.</p>
          </div>
        </div>
        <Button type="button" variant="outline" disabled={loading} onClick={onLocate}
          className="h-10 shrink-0 gap-2 rounded-xl border-primary/20 text-primary hover:bg-primary/[0.06] hover:text-primary">
          <LocateFixed className="size-4" />
          {loading ? "در حال دریافت موقعیت..." : "استفاده از موقعیت فعلی"}
        </Button>
      </div>

      <div className="relative z-0 overflow-hidden rounded-2xl border border-border bg-muted">
        <MapContainer center={IRAN_CENTER} zoom={5} scrollWheelZoom className="h-[310px] w-full sm:h-[390px]">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onChange={onChange} />
          <MapViewport latitude={latitude} longitude={longitude} />
          {hasSelection && (
            <Marker position={[latitude, longitude]} icon={deliveryPinIcon} draggable
              eventHandlers={{
                dragend(event) {
                  const marker = event.target as L.Marker;
                  const position = marker.getLatLng();
                  onChange(position.lat, position.lng);
                },
              }}
            />
          )}
        </MapContainer>
        <div className="pointer-events-none absolute bottom-3 right-3 z-[1000] rounded-xl border border-white/70 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg">
          برای تعیین محل، روی نقشه انتخاب کنید
        </div>
      </div>

      {hasSelection ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
          <MapPin className="size-4 shrink-0" />
          موقعیت تحویل انتخاب شد. برای اصلاح آن، نشانگر را جابه‌جا کنید.
        </div>
      ) : (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-6 text-amber-800">
          <MapPin className="mt-0.5 size-4 shrink-0" />
          هنوز نقطه‌ای انتخاب نشده است. می‌توانید روی نقشه بزنید یا موقعیت فعلی خود را دریافت کنید.
        </div>
      )}
    </div>
  );
}
