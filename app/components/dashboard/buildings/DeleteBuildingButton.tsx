// app/components/dashboard/buildings/DeleteBuildingButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteBuildingAction } from "@/app/actions/building.action";
import { toast } from "sonner";

export default function DeleteBuildingButton({
  buildingId,
}: {
  buildingId: number;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این ساختمان مطمئن هستید؟")) return;
    setIsDeleting(true);
    const result = await deleteBuildingAction(buildingId);
    if (result?.error) {
      alert(result.error);
      setIsDeleting(false);
    }

    toast.success("حذف ساختمان با موفقیت انجام شد");
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-rose-500 hover:underline disabled:opacity-50"
      title="حذف ساختمان"
    >
      {isDeleting ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
