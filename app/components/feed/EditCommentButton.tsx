// app/components/feed/EditCommentButton.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Loader2, Check, X } from "lucide-react";
import { updateCommentAction } from "@/app/actions/feed.action";

interface Props {
  postId: string;
  commentId: number;
  initialContent: string;
  initialIsActive: boolean;
}

export default function EditCommentButton({
  postId,
  commentId,
  initialContent,
  initialIsActive,
}: Props) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [content, setContent] = useState(initialContent);
  const [isActive, setIsActive] = useState(initialIsActive);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setIsLoading(true);
    const result = await updateCommentAction(postId, commentId, {
      content,
      is_active: isActive,
    });

    if (result?.success) {
      setIsEditing(false);
      router.refresh();
    } else {
      alert(result?.error || "خطایی رخ داد");
    }
    setIsLoading(false);
  };

  if (!isEditing) {
    return (
      <button
        onClick={() => setIsEditing(true)}
        className="text-blue-500 hover:underline flex items-center gap-1 text-xs"
      >
        <Pencil className="h-3 w-3" /> ویرایش
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2 w-full mt-2">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={2}
        className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
      />

      {/* 👈 چک‌باکس وضعیت */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded accent-brand-500"
        />
        <span className="text-xs text-fg-secondary">
          کامنت فعال باشد (قابل نمایش)
        </span>
      </label>

      <div className="flex items-center gap-2 justify-end">
        <button
          onClick={() => setIsEditing(false)}
          disabled={isLoading}
          className="px-3 py-1 text-xs text-fg-muted hover:text-fg-primary"
        >
          لغو
        </button>
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-500 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Check className="h-3 w-3" />
          )}{" "}
          ذخیره
        </button>
      </div>
    </div>
  );
}
