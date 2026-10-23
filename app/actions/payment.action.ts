// app/actions/payment.action.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { baseurl } from "../utils/config";

export async function updateWalletBalanceAction(
  walletId: number,
  newBalance: number,
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/payment/user_wallet/${walletId}/`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ balance: newBalance }),
      },
    );

    if (!res.ok) return { error: "خطا در به‌روزرسانی موجودی" };

    revalidatePath(`/dashboard/payments/${walletId}`);
    revalidatePath(`/dashboard/payments`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}
