import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import UnitForm from "@/app/components/dashboard/buildings/UnitForm";

export default async function CreateUnitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/dashboard/login");

  return <UnitForm token={token} buildingId={id} mode="create" />;
}