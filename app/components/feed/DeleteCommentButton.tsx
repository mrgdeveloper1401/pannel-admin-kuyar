// app/components/dashboard/feed/DeleteCommentButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteCommentAction } from "@/app/actions/feed.action";

export default function DeleteCommentButton({
  postId,
  commentId,
}: {
  postId: string;
  commentId: number;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این کامنت مطمئن هستید؟")) return;
    setIsDeleting(true);
    const result = await deleteCommentAction(postId, commentId);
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
      title="حذف کامنت"
    >
      {isDeleting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </button>
  );
}
