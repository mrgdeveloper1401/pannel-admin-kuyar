// app/dashboard/users/[id]/notification/create/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import NotificationForm from "@/app/components/dashboard/notifications/NotificationForm";

export default async function CreateNotificationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/users/login");

  return <NotificationForm token={token} userId={id} mode="create" />;
}