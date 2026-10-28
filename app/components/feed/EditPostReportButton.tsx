// app/components/feed/EditPostReportButton.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Loader2, Check, X } from "lucide-react";
import { updatePostReportAction } from "@/app/actions/feed.action";

interface Props {
  postId: string;
  reportId: number;
  initialTitle: string;
  initialDescription: string;
}

export default function EditPostReportButton({
  postId,
  reportId,
  initialTitle,
  initialDescription,
}: Props) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setIsLoading(true);

    const result = await updatePostReportAction(postId, reportId, {
      title,
      description,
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
    <div className="flex flex-col gap-2 w-full mt-2 p-3 rounded-xl border border-border-subtle bg-bg-primary/50">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="عنوان گزارش"
        className="w-full rounded-lg border border-border-subtle bg-bg-primary py-1.5 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="توضیحات"
        rows={2}
        className="w-full rounded-lg border border-border-subtle bg-bg-primary py-1.5 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
      />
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
