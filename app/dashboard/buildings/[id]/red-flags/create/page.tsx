// app/dashboard/buildings/[id]/red-flags/create/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import RedFlagCreateForm from "@/app/components/dashboard/buildings/RedFlagCreateForm";

export default async function CreateRedFlagPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/login");

  return <RedFlagCreateForm token={token} buildingId={id} />;
}