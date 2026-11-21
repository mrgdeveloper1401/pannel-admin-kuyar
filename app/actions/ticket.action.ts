// app/actions/ticket.action.ts

import { SupportTicketType } from "../types/ticket.type";
import { authHeaders, baseurl } from "../utils/config";

export async function updateTicket(
  token: string,
  id: string | number,
  payload: Partial<
    Pick<
      SupportTicketType,
      "subject" | "status" | "category" | "assigned_staff_user_id"
    >
  >,
) {
  const res = await fetch(`${baseurl}/admin/building/support_ticket/${id}/`, {
    method: "PATCH", // PATCH تا فقط فیلدهای ارسالی تغییر کنند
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
  const res = await fetch(`${baseurl}/admin/building/support_ticket/${id}/`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail || "خطا در حذف تیکت");
  }
  return true;
}
