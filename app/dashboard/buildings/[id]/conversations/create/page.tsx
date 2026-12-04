// app/dashboard/buildings/[id]/conversations/create/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CreateConversationForm from "@/app/components/dashboard/conversations/CreateConversationForm";

export default async function CreateConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;

  if (!token) redirect("/login");

  return <CreateConversationForm token={token} buildingId={Number(id)} />;
}
