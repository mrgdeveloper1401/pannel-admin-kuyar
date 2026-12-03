// app/components/dashboard/DeleteUserButton.tsx
"use client";

import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { deleteUserAction } from "@/app/actions/user.action";
import { toast } from "sonner";

export default function DeleteUserButton({ userId }: { userId: number }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    // گرفتن تاییدیه از کاربر
    if (!window.confirm("آیا از حذف این کاربر مطمئن هستید؟")) return;

    setIsDeleting(true);
    const result = await deleteUserAction(userId);

    if (result?.error) {
      alert(result.error);
      setIsDeleting(false);
    }

    toast.success("حذف کاربر با موفقیت انجام شد");
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/20 text-rose-500 transition hover:bg-rose-500/10 disabled:opacity-50"
      title="حذف کاربر"
    >
      {isDeleting ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
