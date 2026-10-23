// app/components/dashboard/buildings/DeleteUnitButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteBuildingUnitAction } from "@/app/actions/building.action";

export default function DeleteUnitButton({
  buildingId,
  unitId,
}: {
  buildingId: string;
  unitId: number;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این واحد مطمئن هستید؟")) return;
    setIsDeleting(true);
    const result = await deleteBuildingUnitAction(buildingId, unitId);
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
      title="حذف واحد"
    >
      {isDeleting ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
