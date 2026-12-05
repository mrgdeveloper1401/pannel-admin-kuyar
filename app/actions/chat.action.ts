// app/actions/chat.action.ts
"use server";

import { revalidatePath } from "next/cache";
import { baseurl } from "../utils/config";

export async function createConversation(
  token: string,
  payload: { title: string; building_id: number },
) {
  const res = await fetch(`${baseurl}/admin/chat/conversation/`, {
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
      : "خطا در ایجاد مکالمه";
    throw new Error(msg);
  }

  revalidatePath("/dashboard/conversations");
  return res.json();
}

export async function getMessages(
  token: string,
  conversationId: number | string,
) {
  const res = await fetch(
    `${baseurl}/admin/chat/conversation/${conversationId}/message/`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );
  if (!res.ok) throw new Error("خطا در دریافت پیام‌ها");
  return res.json();
}

export async function sendMessage(
  token: string,
  conversationId: number | string,
  content: string,
) {
  const res = await fetch(
    `${baseurl}/admin/chat/conversation/${conversationId}/message/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content }),
    },
  );
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(
      data ? Object.values(data).flat().join(" | ") : "خطا در ارسال پیام",
    );
  }
  return res.json();
}

export async function uploadChatFile(token: string, file: File) {
  const form = new FormData();
  form.append("message_file", file);

  const res = await fetch(`${baseurl}/admin/chat/upload_file_chat/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const msg = data ? Object.values(data).flat().join(" | ") : "خطا در آپلود فایل";
    throw new Error(msg);
  }
  return res.json();   // { id, message_file, media_type, media_size, ... }
}