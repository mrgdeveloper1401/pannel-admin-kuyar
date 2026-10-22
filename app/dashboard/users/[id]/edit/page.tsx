// app/dashboard/users/[id]/edit/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "@/app/utils/config";
import UserEditForm from "@/app/components/dashboard/users/UserEditForm";
import { AlertCircle } from "lucide-react";
import Link from "next/link";

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // در Next.js 15 باید params را await کنیم
  const resolvedParams = await params;
  const id = resolvedParams.id;

  const token = (await cookies()).get("access_token")?.value;

  if (!token) {
    redirect("/dashboard/users/login");
  }

  // دریافت اطلاعات کاربر
  let user = null;
  try {
    const res = await fetch(`${baseurl}/admin/auth/users/${id}/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    
    if (res.ok) {
      user = await res.json();
    }
  } catch (error) {
    console.error("Error fetching user:", error);
  }

  // اگر کاربر پیدا نشد
  if (!user) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-fg-secondary">
        <AlertCircle className="h-10 w-10 text-rose-500 mb-2" />
        <p>کاربر یافت نشد یا خطایی در دریافت اطلاعات رخ داده است.</p>
        <Link href="/dashboard/users" className="mt-4 text-brand-500 hover:underline">
          بازگشت به لیست کاربران
        </Link>
      </div>
    );
  }

  return <UserEditForm token={token} user={user} />;
}