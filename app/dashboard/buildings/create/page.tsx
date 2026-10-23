// app/dashboard/buildings/create/page.tsx
import BuildingCreateForm from "@/app/components/dashboard/buildings/BuildingCreateForm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function CreateBuildingPage() {
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/dashboard/login");

  return <BuildingCreateForm token={token} />;
}
