// app/components/dashboard/ticket/CreateTicketButton.tsx
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import CreateTicketModal from "./CreateTicketModal";

export default function CreateTicketButton({ token }: { token: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
      >
        <Plus className="h-4 w-4" />
        ایجاد تیکت
      </button>
      {open && (
        <CreateTicketModal token={token} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
