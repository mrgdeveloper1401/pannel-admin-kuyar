// app/components/dashboard/conversations/CreateConversationButton.tsx
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import CreateConversationModal from "./CreateConversationModal";

export default function CreateConversationButton({
  token,
  buildingId,
}: {
  token: string;
  buildingId: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 rounded-lg bg-brand-500/10 px-3 py-1.5 text-sm font-bold text-brand-500 transition hover:bg-brand-500/20"
      >
        <Plus className="h-4 w-4" />
        ایجاد مکالمه
      </button>
      {open && (
        <CreateConversationModal
          token={token}
          buildingId={buildingId}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
