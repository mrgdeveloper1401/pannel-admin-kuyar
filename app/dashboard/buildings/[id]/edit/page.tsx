// app/dashboard/buildings/[id]/edit/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "@/app/utils/config";
import BuildingEditForm from "@/app/components/dashboard/buildings/BuildingEditForm";

export default async function EditBuildingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/login");

  const headers = { Authorization: `Bearer ${token}` };

  // اجرای همزمان درخواست‌ها
  const [buildingRes, statesRes] = await Promise.all([
    fetch(`${baseurl}/admin/building/building/${id}/`, { headers, cache: "no-store" }),
    fetch(`${baseurl}/core/states/`, { headers, cache: "no-store" }), // برای انتخاب شهر
  ]);

  if (!buildingRes.ok) {
    return <div className="text-center text-rose-500 mt-10">ساختمان یافت نشد.</div>;
  }

  const building = await buildingRes.json();
  const states = statesRes.ok ? await statesRes.json() : [];

  return <BuildingEditForm token={token} building={building} states={states} />;
}