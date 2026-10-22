// app/components/dashboard/notifications/DeleteNotificationButton.tsx
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { deleteUserNotificationAction } from "@/app/actions/user.action";

export default function DeleteNotificationButton({
  userId,
  notificationId,
}: {
  userId: string;
  notificationId: number;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این اعلان مطمئن هستید؟")) return;
    setIsDeleting(true);
    const result = await deleteUserNotificationAction(userId, notificationId);
    if (result?.error) {
      alert(result.error);
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-xs font-medium text-rose-500 hover:underline flex items-center gap-1 disabled:opacity-50"
    >
      {isDeleting ? <Loader2 className="h-3 w-3 animate-spin" /> : "حذف"}
    </button>
  );
}
