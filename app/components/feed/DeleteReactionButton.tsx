// app/components/dashboard/feed/DeleteReactionButton.tsx
"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteReactionAction } from "@/app/actions/feed.action";

export default function DeleteReactionButton({
  postId,
  reactionId,
}: {
  postId: string;
  reactionId: number;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("آیا از حذف این ری‌اکشن مطمئن هستید؟")) return;
    setIsDeleting(true);
    const result = await deleteReactionAction(postId, reactionId);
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
      title="حذف ری‌اکشن"
    >
      {isDeleting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </button>
  );
}
