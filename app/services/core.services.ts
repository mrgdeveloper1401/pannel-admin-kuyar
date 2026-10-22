// app/services/core.services.ts

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "../utils/config";

export async function getDashboardStats() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  try {
    const res = await fetch(
      `${baseurl}/admin/core/dashboard_count`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store", // جلوگیری از کش شدن دیتای آماری
      },
    );

    if (res.status === 401) {
      // توکن منقضی شده
      redirect("/login");
    }

    if (!res.ok) {
      console.error("Failed to fetch stats:", res.statusText);
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error("Dashboard fetch error:", error);
    return null;
  }
}
