import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { baseurl } from "@/app/utils/config";
import UnitForm from "@/app/components/dashboard/buildings/UnitForm";

export default async function EditUnitPage({
  params,
}: {
  params: Promise<{ id: string; unitId: string }>;
}) {
  const { id, unitId } = await params;
  const token = (await cookies()).get("access_token")?.value;
  if (!token) redirect("/dashboard/login");

  const res = await fetch(
    `${baseurl}/admin/building/building/${id}/building_unit/${unitId}/`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );

  if (!res.ok)
    return (
      <div className="text-center text-rose-500 mt-10">واحد یافت نشد.</div>
    );
  const unit = await res.json();

  return (
    <UnitForm token={token} buildingId={id} mode="edit" initialData={unit} />
  );
}
