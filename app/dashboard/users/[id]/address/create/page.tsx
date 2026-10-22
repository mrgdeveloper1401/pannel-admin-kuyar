// app/dashboard/users/[id]/address/create/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AddressForm from "@/app/components/dashboard/user_adress/AddressForm";

export default async function CreateAddressPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/users/login");

  return <AddressForm token={token} userId={id} mode="create" />;
}