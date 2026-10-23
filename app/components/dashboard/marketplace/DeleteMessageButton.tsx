// app/components/dashboard/marketplace/DeleteMessageButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteMessageAction } from "@/app/actions/marketplace.action";

interface Props {
  businessId: string;
  convId: string;
  messageId: number;
}

export default function DeleteMessageButton({
  businessId,
  convId,
  messageId,
}: Props) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این پیام مطمئن هستید؟")) return;

    setIsDeleting(true);
    const result = await deleteMessageAction(businessId, convId, messageId);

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
      title="حذف پیام"
    >
      {isDeleting ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
