// app/api/auth/login/route.ts
import { baseurl, convertToEnglishDigits } from "@/app/utils/config";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  const newBody = {
    phone: convertToEnglishDigits(body.phone),
    password: body.password,
  };

  try {
    const res = await fetch(`${baseurl}/auth/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBody),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    if (!data.user?.is_staff) {
      return NextResponse.json(
        { detail: "شما دسترسی لازم برای ورود به پنل ادمین را ندارید." },
        { status: 403 },
      );
    }

    const response = NextResponse.json({ user: data.user });

    // ==========================================
    // محاسبه زمان انقضا برای Access Token
    // ==========================================
    // اگر بک‌اند زمان نداد، یک پیش‌فرض (مثلاً ۱ روز) در نظر می‌گیریم
    let accessMaxAge = 60 * 60 * 24;

    if (data.access_token_life_time) {
      const expireTime = new Date(data.access_token_life_time).getTime();
      const currentTime = Date.now();
      // اختلاف زمانی به ثانیه
      accessMaxAge = Math.floor((expireTime - currentTime) / 1000);
    }

    // ==========================================
    // محاسبه زمان انقضا برای Refresh Token
    // ==========================================
    let refreshMaxAge = 60 * 60 * 24 * 7; // پیش‌فرض ۷ روز

    if (data.refresh_token_life_time) {
      const expireTime = new Date(data.refresh_token_life_time).getTime();
      const currentTime = Date.now();
      refreshMaxAge = Math.floor((expireTime - currentTime) / 1000);
    }

    // ست کردن کوکی‌ها با زمان دقیق
    response.cookies.set("access_token", data.access, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: accessMaxAge, // 👈 استفاده از مقدار محاسبه‌شده
    });

    response.cookies.set("refresh_token", data.refresh, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: refreshMaxAge, // 👈 استفاده از مقدار محاسبه‌شده
    });

    return response;
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { detail: "خطا در ارتباط با سرور" },
      { status: 500 },
    );
  }
}
