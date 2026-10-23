// app/components/dashboard/buildings/DeleteRedFlagButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteRedFlagAction } from "@/app/actions/building.action";

export default function DeleteRedFlagButton({
  buildingId,
  flagId,
}: {
  buildingId: string;
  flagId: number;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این گزارش مطمئن هستید؟")) return;
    setIsDeleting(true);
    const result = await deleteRedFlagAction(buildingId, flagId);
    if (result?.error) {
      alert(result.error);
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-rose-500 hover:underline disabled:opacity-50"
      title="حذف گزارش"
    >
      {isDeleting ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
