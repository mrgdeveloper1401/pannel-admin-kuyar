// app/actions/auth.action.ts
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "../utils/config";

export const logoutAction = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  cookieStore.delete("refresh_token");

  redirect("/login/");
};
