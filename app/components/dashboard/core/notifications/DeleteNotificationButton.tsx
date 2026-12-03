// app/components/dashboard/core/notifications/DeleteNotificationButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteNotificationAction } from "@/app/actions/notification.action";
import { toast } from "sonner";

export default function DeleteNotificationButton({
  notificationId,
}: {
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
      className="text-rose-500 hover:underline disabled:opacity-50"
      title="حذف اعلان"
    >
      {isDeleting ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
