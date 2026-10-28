// app/components/dashboard/buildings/ToggleMembershipStatus.tsx
"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, Clock } from "lucide-react";
import { updateMembershipStatusAction } from "@/app/actions/building.action";

interface Props {
  buildingId: string;
  unitId: string;
  membershipId: number;
  currentStatus: string;
}

export default function ToggleMembershipStatus({
  buildingId,
  unitId,
  membershipId,
  currentStatus,
}: Props) {
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    const newStatus = currentStatus === "APPROVED" ? "PENDING" : "APPROVED";

    if (
      !window.confirm(
        `آیا از تغییر وضعیت به ${newStatus === "APPROVED" ? "تأیید شده" : "در انتظار"} مطمئن هستید؟`,
      )
    ) {
      return;
    }

    setIsLoading(true);
    const result = await updateMembershipStatusAction(
      buildingId,
      unitId,
      membershipId,
      newStatus,
    );

    if (result?.error) {
      alert(result.error);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return <Loader2 className="h-4 w-4 animate-spin text-brand-500" />;
  }

  return (
    <button
      onClick={handleToggle}
      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${
        currentStatus === "APPROVED"
          ? "bg-emerald-500/10 text-emerald-500"
          : "bg-amber-500/10 text-amber-500"
      }`}
      title="کلیک کنید تا وضعیت تغییر کند"
    >
      {currentStatus === "APPROVED" ? (
        <>
          <ShieldCheck className="h-3.5 w-3.5" /> تأیید شده
        </>
      ) : (
        <>
          <Clock className="h-3.5 w-3.5" /> در انتظار
        </>
      )}
    </button>
  );
}
