// app/components/dashboard/buildings/DeleteReservationButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteReservationAction } from "@/app/actions/building.action";

interface Props {
  buildingId: string;
  unitId: string;
  reservationId: number;
}

export default function DeleteReservationButton({
  buildingId,
  unitId,
  reservationId,
}: Props) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این رزرو مطمئن هستید؟")) return;

    setIsDeleting(true);
    const result = await deleteReservationAction(
      buildingId,
      unitId,
      reservationId,
    );

    if (result?.error) {
      alert(result.error);
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-rose-500 hover:underline disabled:opacity-50 flex items-center justify-center"
      title="حذف رزرو"
    >
      {isDeleting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </button>
  );
}
