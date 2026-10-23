// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { baseurl } from "./app/utils/config";

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;
  const { pathname } = request.nextUrl;

  // ۱. اگر توکن اکسس داشت و می‌خواست بره لاگین -> بفرستش داشبورد
  if (accessToken && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // ۲. اگر توکن اکسس نداشت ولی رفرش داشت -> تلاش برای رفرش
  if (!accessToken && refreshToken) {
    try {
      // درخواست به بک‌اند برای گرفتن توکن جدید (از fetch استفاده می‌کنیم چون در Edge هستیم)
      const res = await fetch(`${baseurl}/auth/token/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      if (res.ok) {
        const data = await res.json();
        const newAccess = data.access;

        // ساخت پاسخ برای ادامه مسیر
        const response = NextResponse.next();
        
        // ست کردن کوکی جدید در پاسخ
        response.cookies.set("access_token", newAccess, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 2, // 2 hour
        });

        return response;
      } else {
        // اگر رفرش توکن هم منقضی شده بود، کوکی‌ها را پاک کن و بفرست لاگین
        const response = NextResponse.redirect(new URL("/login", request.url));
        response.cookies.delete("access_token");
        response.cookies.delete("refresh_token");
        return response;
      }
    } catch (error) {
      // در صورت خطای شبکه
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // ۳. اگر نه اکسس داشت نه رفرش، و می‌خواست بره داشبورد -> بفرست لاگین
  if (!accessToken && !refreshToken && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};