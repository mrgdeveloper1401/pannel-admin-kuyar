// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;
  const { pathname } = request.nextUrl;

  // اگر کاربر توکن نداشت و می‌خواست وارد داشبورد شود
  if (!token && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // اگر کاربر توکن داشت و می‌خواست وارد صفحه لاگین شود
  if (token && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

// تعیین مسیرهایی که middleware باید روی آن‌ها اجرا شود
export const config = {
  matcher: ["/dashboard/:path*"],
};