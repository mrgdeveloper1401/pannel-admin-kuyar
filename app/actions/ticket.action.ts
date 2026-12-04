// app/actions/ticket.action.ts
"use server"

import { revalidatePath } from "next/cache";
import { SupportTicketType } from "../types/ticket.type";
import { authHeaders, baseurl } from "../utils/config";

export async function updateTicket(
  token: string,
  id: string | number,
  payload: Partial<Pick<SupportTicketType, "subject" | "status" | "category">>,
) {
  const res = await fetch(`${baseurl}/admin/ticket/support_ticket/${id}/`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail || "خطا در ویرایش تیکت");
  }
  return res.json() as Promise<SupportTicketType>;
}

export async function deleteTicket(token: string, id: string | number) {
  const res = await fetch(`${baseurl}/admin/ticket/support_ticket/${id}/`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail || "خطا در حذف تیکت");
  }
  return true;
}

export async function createTicket(
  token: string,
  payload: {
    subject: string;
    category: string;
    status?: string;
  },
) {
  const res = await fetch(`${baseurl}/admin/ticket/support_ticket/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const msg = data
      ? Object.values(data).flat().join(" | ")
      : "خطا در ایجاد تیکت";
    throw new Error(msg);
  }

  revalidatePath("/dashboard/tickets");
  return res.json();
}
