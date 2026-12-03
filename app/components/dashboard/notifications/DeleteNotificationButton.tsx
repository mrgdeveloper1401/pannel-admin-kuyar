// app/components/dashboard/notifications/DeleteNotificationButton.tsx
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { deleteNotificationAction } from "@/app/actions/notification.action";
import { toast } from "sonner";

export default function DeleteNotificationButton({
  notificationId,
}: {
  userId?: string;
  notificationId: number;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این اعلان مطمئن هستید؟")) return;
    setIsDeleting(true);
    const result = await deleteNotificationAction(notificationId);
    if (result?.error) {
      alert(result.error);
      setIsDeleting(false);
    }

    toast.success("اعلان با موفقیت حذف شد");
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
