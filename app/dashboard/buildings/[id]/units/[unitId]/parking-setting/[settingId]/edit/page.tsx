// app/dashboard/buildings/[id]/units/[unitId]/parking-setting/[settingId]/edit/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "@/app/utils/config";
import ParkingSettingForm from "@/app/components/dashboard/buildings/ParkingSettingForm";

export default async function EditParkingSettingPage({ params }: { params: Promise<{ id: string; unitId: string; settingId: string }> }) {
  const { id, unitId, settingId } = await params;
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/dashboard/login");

  const res = await fetch(`${baseurl}/admin/building/building/${id}/building_unit/${unitId}/parking_setting/${settingId}/`, {
    headers: { Authorization: `Bearer ${token}` }, cache: "no-store",
  });
  if (!res.ok) return <div className="text-rose-500 text-center">تنظیمات یافت نشد.</div>;
  const setting = await res.json();

  return <ParkingSettingForm token={token} buildingId={id} unitId={unitId} mode="edit" initialData={setting} />;
}