// app/actions/notification.action.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { baseurl } from "../utils/config";

export async function deleteNotificationAction(notificationId: number) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/core/public_notifications/${notificationId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (!res.ok) return { error: "خطا در حذف اعلان" };

    revalidatePath("/dashboard/core/public_notifications");
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}