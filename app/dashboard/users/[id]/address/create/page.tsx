// app/dashboard/users/[id]/address/create/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AddressForm from "@/app/components/dashboard/user_adress/AddressForm";
import { baseurl } from "@/app/utils/config";

export default async function CreateAddressPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/login");

  // 👈 دریافت لیست استان‌ها از سرور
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

  return <AddressForm token={token} userId={id} mode="create" states={states} />;
}