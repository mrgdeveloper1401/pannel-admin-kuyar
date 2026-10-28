// app/components/dashboard/payments/EditWalletBalance.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit, Loader2, CheckCircle2 } from "lucide-react";
import { updateWalletBalanceAction } from "@/app/actions/payment.action";

export default function EditWalletBalance({
  walletId,
  currentBalance,
}: {
  walletId: number;
  currentBalance: number;
}) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [balance, setBalance] = useState(currentBalance);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const result = await updateWalletBalanceAction(walletId, Number(balance));

    if (result?.error) {
      alert(result.error);
    } else {
      setIsEditing(false);
      router.refresh();
    }
    setIsLoading(false);
  };

  if (!isEditing) {
    return (
      <div className="flex items-center gap-3">
        <span
          className={`text-2xl font-black ${currentBalance > 0 ? "text-emerald-500" : "text-fg-primary"}`}
        >
          {currentBalance.toLocaleString()} تومان
        </span>
        {/* <button
          onClick={() => setIsEditing(true)}
          className="flex items-center gap-1 rounded-lg border border-border-subtle px-2 py-1 text-xs text-fg-secondary hover:text-brand-500 hover:border-brand-500/30 transition"
        >
          <Edit className="h-3.5 w-3.5" /> اصلاح موجودی
        </button> */}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="number"
        value={balance}
        onChange={(e) => setBalance(Number(e.target.value))}
        className="w-40 rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="rounded-xl bg-brand-500 p-2 text-white hover:bg-brand-600 disabled:opacity-50"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
      </button>
      <button
        type="button"
        onClick={() => setIsEditing(false)}
        className="text-xs text-rose-500 hover:underline"
      >
        لغو
      </button>
    </form>
  );
}
