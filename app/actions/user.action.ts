// app/actions/user.action.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { baseurl } from "../utils/config";

export async function deleteUserAction(userId: number) {
  const token = (await cookies()).get("access_token")?.value;

  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(`${baseurl}/admin/auth/users/${userId}/`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      // در صورت خطا (مثلاً 404 یا 403)
      return { error: "خطا در حذف کاربر" };
    }

    // آپدیت کردن داده‌های صفحه لیست
    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function deleteUserAddressAction(
  userId: string,
  addressId: number,
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/auth/users/${userId}/user_address/${addressId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) return { error: "خطا در حذف آدرس" };

    revalidatePath(`/dashboard/users/${userId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function sendGroupNotificationAction(payload: {
  user_ids: number[];
  title: string;
  content: string;
}) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/core/create_user_group_notification`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) {
      const errData = await res.json();
      return { error: errData.detail || "خطا در ارسال اعلان گروهی" };
    }

    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}
