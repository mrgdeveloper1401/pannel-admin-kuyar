// app/dashboard/users/[id]/notification/[notificationId]/edit/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "@/app/utils/config";
import NotificationForm from "@/app/components/dashboard/notifications/NotificationForm";

export default async function EditNotificationPage({
  params,
}: {
  params: Promise<{ id: string; notificationId: string }>;
}) {
  const { id, notificationId } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/users/login");

  let notification = null;
  try {
    const res = await fetch(
      `${baseurl}/admin/auth/users/${id}/notification/${notificationId}/`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
    if (res.ok) notification = await res.json();
  } catch (error) {
    console.error(error);
  }

  if (!notification) {
    return (
      <div className="text-center text-rose-500 mt-10">اعلان یافت نشد.</div>
    );
  }

  return (
    <NotificationForm
      token={token}
      userId={id}
      mode="edit"
      initialData={notification}
    />
  );
}
