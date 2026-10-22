// app/dashboard/users/create/page.tsx
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import UserCreateForm from "@/app/components/dashboard/users/UserCreateForm";

export default async function CreateUserPage() {
  const token = (await cookies()).get("access_token")?.value;

  if (!token) {
    redirect("//login");
  }

  return <UserCreateForm token={token} />;
}