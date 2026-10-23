// app/dashboard/buildings/[id]/units/[unitId]/parking-setting/create/page.tsx
import ParkingSettingForm from "@/app/components/dashboard/buildings/ParkingSettingForm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function CreateParkingSettingPage({ params }: { params: Promise<{ id: string; unitId: string }> }) {
  const { id, unitId } = await params;
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/dashboard/login");
  return <ParkingSettingForm token={token} buildingId={id} unitId={unitId} mode="create" />;
}