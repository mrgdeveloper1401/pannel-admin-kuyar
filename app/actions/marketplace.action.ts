// app/actions/marketplace.action.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { baseurl } from "../utils/config";

export async function updateBusinessStatusAction(
  businessId: number,
  newStatus: "ACTIVE" | "SUSPENDED" | "PENDING",
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/market_place/local_business/${businessId}/`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      },
    );

    if (!res.ok) return { error: "خطا در تغییر وضعیت کسب‌وکار" };

    revalidatePath(`/dashboard/marketplace/${businessId}`);
    revalidatePath(`/dashboard/marketplace`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function deleteMessageAction(
  businessId: string,
  convId: string,
  messageId: number,
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/market_place/local_business/${businessId}/conversation/${convId}/message/${messageId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) return { error: "خطا در حذف پیام" };

    revalidatePath(
      `/dashboard/marketplace/${businessId}/conversations/${convId}`,
    );
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function updateRequestStatusAction(
  businessId: string,
  requestId: string,
  newStatus: string,
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/market_place/local_business/${businessId}/request/${requestId}/`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      },
    );

    if (!res.ok) return { error: "خطا در تغییر وضعیت درخواست" };

    revalidatePath(
      `/dashboard/marketplace/${businessId}/requests/${requestId}`,
    );
    revalidatePath(`/dashboard/marketplace/${businessId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}
