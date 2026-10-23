// app/dashboard/buildings/[id]/units/[unitId]/memberships/create/page.tsx
import MembershipForm from "@/app/components/dashboard/buildings/MembershipForm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function CreateMembershipPage({
  params,
}: {
  params: Promise<{ id: string; unitId: string }>;
}) {
  const { id, unitId } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/login");

  return (
    <MembershipForm
      token={token}
      buildingId={id}
      unitId={unitId}
      mode="create"
    />
  );
}
