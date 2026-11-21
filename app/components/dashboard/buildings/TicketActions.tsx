// app/components/dashboard/building/TicketActions.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, Pencil, Trash2 } from "lucide-react";
import { SupportTicketType } from "@/app/types/ticket.type";
import EditTicketModal from "./EditTicketModal";
import DeleteTicketModal from "./DeleteTicketModal";

export default function TicketActions({
  ticket,
  token,
}: {
  ticket: SupportTicketType;
  token: string;
}) {
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Link
        href={`/dashboard/tickets/${ticket.id}`}
        className="flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-fg-secondary transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
      >
        <MessageSquare className="h-3.5 w-3.5" />
        مشاهده
      </Link>

      <button
        onClick={() => setShowEdit(true)}
        className="flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-fg-secondary transition hover:border-amber-500/30 hover:bg-amber-500/5 hover:text-amber-500"
      >
        <Pencil className="h-3.5 w-3.5" />
        ویرایش
      </button>

      <button
        onClick={() => setShowDelete(true)}
        className="flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-fg-secondary transition hover:border-rose-500/30 hover:bg-rose-500/5 hover:text-rose-500"
      >
        <Trash2 className="h-3.5 w-3.5" />
        حذف
      </button>

      {showEdit && (
        <EditTicketModal
          ticket={ticket}
          token={token}
          onClose={() => setShowEdit(false)}
        />
      )}
      {showDelete && (
        <DeleteTicketModal
          ticketId={ticket.id}
          ticketSubject={ticket.subject}
          token={token}
          onClose={() => setShowDelete(false)}
        />
      )}
    </div>
  );
}
