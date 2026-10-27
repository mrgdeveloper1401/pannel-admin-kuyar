// app/dashboard/core/public_notifications/[id]/edit/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "@/app/utils/config";
import NotificationForm from "@/app/components/dashboard/core/notifications/NotificationForm";

export default async function EditNotificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/login");

  const res = await fetch(`${baseurl}/admin/core/public_notifications/${id}/`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok)
    return (
      <div className="text-rose-500 text-center mt-10">اعلان یافت نشد.</div>
    );
  const notification = await res.json();

  return (
    <NotificationForm token={token} mode="edit" initialData={notification} />
  );
}
