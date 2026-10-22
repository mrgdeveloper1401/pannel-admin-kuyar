// app/services/user.services.ts
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "../utils/config";


// تابع کمکی برای گرفتن هدر احراز هویت
async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) redirect("/login");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// دریافت لیست کاربران
export async function getUsers(queryParams: string = "") {
  const headers = await getAuthHeaders();
  const res = await fetch(`${baseurl}/admin/auth/users/${queryParams}`, {
    headers,
    cache: "no-store",
  });
  if (res.status === 401) redirect("/login");
  if (!res.ok) return null;
  return res.json();
}

// دریافت یک کاربر خاص
export async function getUserById(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${baseurl}/admin/auth/users/${id}/`, {
    headers,
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

// دریافت آدرس‌های یک کاربر
export async function getUserAddresses(userId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(
    `${baseurl}/admin/auth/users/${userId}/user_address/`,
    { headers, cache: "no-store" }
  );
  if (!res.ok) return null;
  return res.json();
}

// دریافت تاییدیه‌های یک کاربر
export async function getUserVerifies(userId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(
    `${baseurl}/admin/auth/users/${userId}/user_verify/`,
    { headers, cache: "no-store" }
  );
  if (!res.ok) return null;
  return res.json();
}