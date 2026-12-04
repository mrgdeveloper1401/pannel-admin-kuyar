// app/dashboard/buildings/[id]/conversations/[conversationId]/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "@/app/utils/config";
import type { ChatMessageType } from "@/app/types/chat.type";
import ChatRoom from "@/app/components/dashboard/conversations/ChatRoom";

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string; conversationId: string }>;
}) {
  const { id, conversationId } = await params;
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/login");

  // مکالمه + پیام‌ها به‌صورت موازی
  const [convRes, msgRes] = await Promise.all([
    fetch(`${baseurl}/admin/chat/conversation/${conversationId}/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/chat/conversation/${conversationId}/message/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }),
  ]);

  if (!convRes.ok) {
    return (
      <div className="text-rose-500 text-center mt-10">مکالمه یافت نشد.</div>
    );
  }

  const conversation = await convRes.json();
  const messagesData = msgRes.ok ? await msgRes.json() : [];
  const initialMessages: ChatMessageType[] = Array.isArray(messagesData)
    ? messagesData
    : (messagesData.results ?? []);

  return (
    <ChatRoom
      token={token}
      buildingId={Number(id)}
      conversation={conversation}
      initialMessages={initialMessages}
    />
  );
}
