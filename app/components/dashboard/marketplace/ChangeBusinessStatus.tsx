// app/components/dashboard/marketplace/ChangeBusinessStatus.tsx
"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, ShieldAlert, Clock } from "lucide-react";
import { updateBusinessStatusAction } from "@/app/actions/marketplace.action";

export default function ChangeBusinessStatus({
  businessId,
  currentStatus,
}: {
  businessId: number;
  currentStatus: string;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = async (status: "ACTIVE" | "SUSPENDED" | "PENDING") => {
    if (
      !window.confirm(
        `آیا از تغییر وضعیت به ${status === "ACTIVE" ? "فعال" : status === "SUSPENDED" ? "معلق" : "در انتظار"} مطمئن هستید؟`,
      )
    )
      return;

    setIsLoading(true);
    const result = await updateBusinessStatusAction(businessId, status);
    if (result?.error) {
      alert(result.error);
    }
    setIsLoading(false);
  };

  if (isLoading)
    return <Loader2 className="h-5 w-5 animate-spin text-brand-500" />;

  return (
    <div className="flex items-center gap-2">
      {currentStatus !== "ACTIVE" && (
        <button
          onClick={() => handleChange("ACTIVE")}
          className="flex items-center gap-1 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-500 transition hover:bg-emerald-500/20"
        >
          <ShieldCheck className="h-4 w-4" /> تأیید و فعال‌سازی
        </button>
      )}
      {currentStatus !== "SUSPENDED" && (
        <button
          onClick={() => handleChange("SUSPENDED")}
          className="flex items-center gap-1 rounded-lg bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-500 transition hover:bg-rose-500/20"
        >
          <ShieldAlert className="h-4 w-4" /> تعلیق
        </button>
      )}
      {currentStatus !== "PENDING" && (
        <button
          onClick={() => handleChange("PENDING")}
          className="flex items-center gap-1 rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500 transition hover:bg-amber-500/20"
        >
          <Clock className="h-4 w-4" /> در انتظار
        </button>
      )}
    </div>
  );
}
