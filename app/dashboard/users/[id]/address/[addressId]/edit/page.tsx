// app/dashboard/users/[id]/address/[addressId]/edit/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "@/app/utils/config";
import AddressForm from "@/app/components/dashboard/user_adress/AddressForm";

export default async function EditAddressPage({
  params,
}: {
  params: Promise<{ id: string; addressId: string }>;
}) {
  const { id, addressId } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/login");

  // دریافت اطلاعات آدرس فعلی
  let address = null;
  try {
    const res = await fetch(`${baseurl}/admin/auth/users/${id}/user_address/${addressId}/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.ok) address = await res.json();
  } catch (error) {
    console.error(error);
  }

  if (!address) {
    return <div className="text-center text-rose-500 mt-10">آدرس یافت نشد.</div>;
  }

  // 👈 دریافت لیست استان‌ها
  let states = [];
  try {
    const res = await fetch(`${baseurl}/core/states`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.ok) states = await res.json();
  } catch (error) {
    console.error("Error fetching states:", error);
  }

  return <AddressForm token={token} userId={id} mode="edit" initialData={address} states={states} />;
}