// app/components/dashboard/feed/AddReactionForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, ThumbsUp, Sparkles, AlertTriangle } from "lucide-react";
import { api } from "@/app/utils/config";

interface Props {
  postId: string;
  token: string;
}

export default function AddReactionForm({ postId, token }: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (type: "LIKE" | "CLAP" | "WARN") => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await api.post(
        `/admin/feed/post/${postId}/reaction/`,
        { reaction_type: type },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.status === 201) {
        setIsOpen(false);
        router.refresh();
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "خطا در ثبت ری‌اکشن");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1 text-xs font-bold text-brand-500 bg-brand-500/10 px-2.5 py-1.5 rounded-lg hover:bg-brand-500/20 transition"
      >
        <Plus className="h-3.5 w-3.5" /> افزودن
      </button>
    );
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {error && <span className="text-xs text-rose-500">{error}</span>}
      <div className="flex items-center gap-2 bg-bg-primary p-1 rounded-lg border border-border-subtle shadow-sm">
        <button
          onClick={() => handleAdd("LIKE")}
          disabled={isLoading}
          className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-blue-500 hover:bg-blue-500/10 rounded-md transition"
          title="لایک"
        >
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ThumbsUp className="h-3.5 w-3.5" />} لایک
        </button>
        <button
          onClick={() => handleAdd("CLAP")}
          disabled={isLoading}
          className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-emerald-500 hover:bg-emerald-500/10 rounded-md transition"
          title="تشویق"
        >
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} تشویق
        </button>
        <button
          onClick={() => handleAdd("WARN")}
          disabled={isLoading}
          className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-amber-500 hover:bg-amber-500/10 rounded-md transition"
          title="هشدار"
        >
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <AlertTriangle className="h-3.5 w-3.5" />} هشدار
        </button>
        <button
          onClick={() => setIsOpen(false)}
          className="px-2 py-1.5 text-xs text-fg-muted hover:text-fg-primary transition"
        >
          لغو
        </button>
      </div>
    </div>
  );
}