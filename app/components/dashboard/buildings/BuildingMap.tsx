// app/components/dashboard/buildings/BuildingMap.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "@neshan-maps-platform/maplibre-sdk";
import { mapApiKey } from "@/app/utils/config";

interface Props {
  lat: string | null;
  lng: string | null;
}

export default function BuildingMap({ lat, lng }: Props) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // تبدیل مختصات به عدد
  const latitude = lat ? Number(lat) : null;
  const longitude = lng ? Number(lng) : null;

  useEffect(() => {
    // اگر مختصات نداریم یا کانتینر وجود ندارد، کاری نکن
    if (!latitude || !longitude || !mapContainerRef.current) return;

    // 👈 ۱. ساخت نقشه (دقت کنید: در MapLibre اول lng و بعد lat)
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: "https://static.neshan.org/sdk/maplibre/styles/light.json",
      center: [longitude, latitude], // 👈 ترتیب [طول, عرض]
      zoom: 15,
      apiKey: mapApiKey || "", // کلید API خود را از config.ts می‌خوانیم
    });

    mapRef.current = map;

    // ۲. اضافه کردن کنترل‌های ناوبری (زوم و چرخش)
    map.addControl(new maplibregl.NavigationControl());

    // ۳. اضافه کردن مارکر (نشانگر)
    new maplibregl.Marker()
      .setLngLat([longitude, latitude])
      // اگر بخواهید با کلیک روی مارکر یک متن نشان دهد:
      .setPopup(new maplibregl.Popup().setHTML("<b>موقعیت ساختمان</b>"))
      .addTo(map);

    // ۴. تنظیم وضعیت لود شده
    map.on("load", () => {
      setMapLoaded(true);
    });

    // ۵. پاکسازی (Cleanup) هنگام Unmount شدن کامپوننت
    return () => {
      map.remove();
    };
  }, [latitude, longitude]);

  // اگر مختصات نداریم
  if (!latitude || !longitude) {
    return (
      <div className="h-64 rounded-xl bg-bg-primary flex items-center justify-center text-fg-muted">
        مختصات ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="relative h-64 w-full overflow-hidden rounded-xl border border-border-subtle group">
      {/* کانتینر نقشه */}
      <div ref={mapContainerRef} className="h-full w-full" />

      {/* لایه بارگذاری */}
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-bg-primary/80 backdrop-blur-sm text-sm text-fg-secondary">
          در حال بارگذاری نقشه...
        </div>
      )}

      {/* لینک خروجی به نقشه نشان */}
      <a
        href={`https://neshan.org/maps/@${latitude},${longitude},17z`}
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-3 right-3 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-bold text-gray-800 shadow backdrop-blur-sm transition hover:bg-white z-10"
      >
        مشاهده در نقشه نشان
      </a>
    </div>
  );
}
