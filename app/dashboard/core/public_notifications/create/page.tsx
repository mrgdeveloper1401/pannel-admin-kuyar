// app/dashboard/core/public_notifications/create/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import NotificationForm from "@/app/components/dashboard/core/notifications/NotificationForm";

export default async function CreateNotificationPage() {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/login");
  return <NotificationForm token={token} mode="create" />;
}
