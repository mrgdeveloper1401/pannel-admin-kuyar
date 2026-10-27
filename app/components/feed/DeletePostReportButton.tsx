// app/components/feed/DeletePostReportButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deletePostReportAction } from "@/app/actions/feed.action";

export default function DeletePostReportButton({
  postId,
  reportId,
}: {
  postId: string;
  reportId: number;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این گزارش مطمئن هستید؟")) return;
    setIsDeleting(true);
    const result = await deletePostReportAction(postId, reportId);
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
      title="حذف گزارش"
    >
      {isDeleting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </button>
  );
}
