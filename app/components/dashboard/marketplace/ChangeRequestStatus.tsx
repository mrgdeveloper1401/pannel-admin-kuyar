// app/components/dashboard/marketplace/ChangeRequestStatus.tsx
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { updateRequestStatusAction } from "@/app/actions/marketplace.action";

const STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "ثبت‌شده",
  ACCEPTED: "پذیرفته‌شده",
  REJECTED: "ردشده",
  SCHEDULED: "زمان‌بندی‌شده",
  COMPLETED: "تکمیل‌شده",
  CANCELLED: "لغوشده",
};

export default function ChangeRequestStatus({
  businessId,
  requestId,
  currentStatus,
}: {
  businessId: string;
  requestId: string;
  currentStatus: string;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    if (!newStatus || newStatus === currentStatus) return;

    if (!window.confirm("آیا از تغییر وضعیت این درخواست مطمئن هستید؟")) return;

    setIsLoading(true);
    const result = await updateRequestStatusAction(
      businessId,
      requestId,
      newStatus,
    );
    if (result?.error) {
      alert(result.error);
    }
    setIsLoading(false);
  };

  if (isLoading)
    return <Loader2 className="h-5 w-5 animate-spin text-brand-500" />;

  return (
    <select
      value={currentStatus}
      onChange={handleChange}
      className="rounded-xl border border-border-base bg-bg-secondary px-4 py-2 text-sm font-bold text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
    >
      {Object.entries(STATUS_LABELS).map(([val, label]) => (
        <option key={val} value={val}>
          {label}
        </option>
      ))}
    </select>
  );
}
