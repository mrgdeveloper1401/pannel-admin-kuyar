// app/components/dashboard/buildings/MapPicker.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "@neshan-maps-platform/maplibre-sdk";
import { mapApiKey } from "@/app/utils/config";
import { LocateFixed, Loader2 } from "lucide-react"; // 👈 اضافه کردن آیکون

interface Props {
  initialLat?: string;
  initialLng?: string;
  onLocationSelect: (lat: string, lng: string) => void;
}

export default function MapPicker({
  initialLat,
  initialLng,
  onLocationSelect,
}: Props) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null); // 👈 نگه داشتن رفرنس نقشه
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const [coords, setCoords] = useState(
    initialLat && initialLng ? { lat: initialLat, lng: initialLng } : null,
  );
  const [isLocating, setIsLocating] = useState(false); // 👈 استیت لودینگ برای دکمه موقعیت

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const defaultCenter: [number, number] = [52.5447177001, 29.617614399999987];
    const center: [number, number] =
      initialLng && initialLat
        ? [Number(initialLng), Number(initialLat)]
        : defaultCenter;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: "https://static.neshan.org/sdk/maplibre/styles/light.json",
      center: center,
      zoom: 14,
      apiKey: mapApiKey || "",
    });

    mapRef.current = map; // 👈 ذخیره رفرنس

    map.addControl(new maplibregl.NavigationControl());

    if (initialLat && initialLng) {
      markerRef.current = new maplibregl.Marker()
        .setLngLat([Number(initialLng), Number(initialLat)])
        .addTo(map);
    }

    map.on("click", (e) => {
      const { lng, lat } = e.lngLat;
      const latStr = lat.toFixed(6);
      const lngStr = lng.toFixed(6);

      if (markerRef.current) {
        markerRef.current.setLngLat([lng, lat]);
      } else {
        markerRef.current = new maplibregl.Marker().setLngLat([lng, lat]).addTo(map);
      }

      setCoords({ lat: latStr, lng: lngStr });
      onLocationSelect(latStr, lngStr);
    });

    return () => {
      map.remove();
    };
  }, [initialLat, initialLng, onLocationSelect]);

  // 👈 تابع دریافت موقعیت فعلی
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("مرورگر شما از قابلیت موقعیت‌یابی پشتیبانی نمی‌کند.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const latStr = latitude.toFixed(6);
        const lngStr = longitude.toFixed(6);

        // ۱. جابه‌جایی مارکر
        if (markerRef.current) {
          markerRef.current.setLngLat([longitude, latitude]);
        } else if (mapRef.current) {
          markerRef.current = new maplibregl.Marker()
            .setLngLat([longitude, latitude])
            .addTo(mapRef.current);
        }

        // ۲. پرواز نقشه به موقعیت کاربر (انیمیشن زیبا)
        if (mapRef.current) {
          mapRef.current.flyTo({
            center: [longitude, latitude],
            zoom: 16,
            essential: true,
          });
        }

        // ۳. آپدیت مختصات
        setCoords({ lat: latStr, lng: lngStr });
        onLocationSelect(latStr, lngStr);
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);
        console.error(error);
        alert("خطا در دریافت موقعیت مکانی. لطفاً دسترسی مرورگر را بررسی کنید.");
      },
      { enableHighAccuracy: true } // دقت بالا (استفاده از GPS)
    );
  };

  return (
    <div className="relative h-64 w-full overflow-hidden rounded-xl border border-border-subtle">
      <div ref={mapContainerRef} className="h-full w-full" />
      
      {/* نمایش مختصات */}
      <div className="absolute top-3 right-3 z-10 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-bold text-gray-800 shadow backdrop-blur-sm">
        {coords
          ? `عرض: ${coords.lat} - طول: ${coords.lng}`
          : "برای انتخاب موقعیت روی نقشه کلیک کنید"}
      </div>

      {/* 👈 دکمه موقعیت فعلی من */}
      <button
        type="button"
        onClick={handleLocateMe}
        disabled={isLocating}
        className="absolute bottom-3 right-3 z-10 flex items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-sm font-bold text-brand-600 shadow backdrop-blur-sm transition hover:bg-white disabled:opacity-50"
        title="موقعیت فعلی من"
      >
        {isLocating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LocateFixed className="h-4 w-4" />
        )}
        {isLocating ? "در حال یافتن..." : "موقعیت من"}
      </button>
    </div>
  );
}