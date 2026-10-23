// app/components/dashboard/buildings/DeleteMembershipButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteMembershipAction } from "@/app/actions/building.action";

interface Props {
  buildingId: string;
  unitId: string;
  membershipId: number;
}

export default function DeleteMembershipButton({
  buildingId,
  unitId,
  membershipId,
}: Props) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این ساکن مطمئن هستید؟")) return;

    setIsDeleting(true);
    const result = await deleteMembershipAction(
      buildingId,
      unitId,
      membershipId,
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
      title="حذف ساکن"
    >
      {isDeleting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </button>
  );
}
