// app/components/dashboard/buildings/ToggleRedFlagStatus.tsx
"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toggleRedFlagStatusAction } from "@/app/actions/building.action";

interface Props {
  buildingId: string;
  flagId: number;
  field: "is_reviewed" | "is_valid";
  currentValue: boolean;
}

export default function ToggleRedFlagStatus({
  buildingId,
  flagId,
  field,
  currentValue,
}: Props) {
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    const result = await toggleRedFlagStatusAction(
      buildingId,
      flagId,
      field,
      !currentValue,
    );
    if (result?.error) {
      alert(result.error);
      setIsLoading(false);
    }
  };

  if (isLoading)
    return <Loader2 className="h-4 w-4 animate-spin text-brand-500" />;

  return (
    <button
      onClick={handleToggle}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition hover:opacity-80 ${
        currentValue
          ? "bg-emerald-500/10 text-emerald-500"
          : "bg-rose-500/10 text-rose-500"
      }`}
    >
      {currentValue ? (
        <CheckCircle2 className="h-3.5 w-3.5" />
      ) : (
        <XCircle className="h-3.5 w-3.5" />
      )}
      {currentValue ? "بله" : "خیر"}
    </button>
  );
}
