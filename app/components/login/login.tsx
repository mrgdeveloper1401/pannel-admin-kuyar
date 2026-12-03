// app/components/login/login.tsx
"use client";

import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Mail,
  KeyRound,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);

    if (!phone || !password) {
      setError("لطفاً شماره موبایل و رمز عبور را وارد کنید.");
      return;
    }

    setIsLoading(true);

    try {
      // درخواست به API Route خودمان (نه مستقیماً به بک‌اند)
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || "خطا در ورود");
      }

      // show message after success
      toast.success("به کوی یار خوش آمدید! 👋", {
        description: "با موفقیت وارد حساب کاربری شدید.",
      });

      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1500);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "خطایی رخ داد لطفا دوباره تلاش کنید";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-4 py-12 transition-colors duration-300">
      {/* هاله‌های نوری پس‌زمینه (برند بنفش) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-brand-400/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md z-10">
        {/* کارت */}
        <div className="rounded-3xl border border-border-base bg-bg-secondary/90 p-8 shadow-2xl shadow-brand-900/10 backdrop-blur-xl">
          {/* آیکون بالای کارت */}
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-lg shadow-brand-500/30">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>

          <h1 className="text-center text-2xl font-bold text-fg-primary">
            ورود به پنل مدیریت
          </h1>
          <p className="mt-2 text-center text-sm text-fg-secondary">
            برای ادامه وارد حساب کاربری خود شوید
          </p>

          {/* نمایش خطا */}
          {error && (
            <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-center text-sm text-red-500">
              {error}
            </div>
          )}

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            {/* شماره موبایل */}
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                شماره موبایل
              </label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-500/50" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  dir="ltr"
                  disabled={isLoading}
                  className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 pr-11 pl-4 text-left text-fg-primary placeholder:text-fg-muted outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:opacity-50"
                />
              </div>
            </div>

            {/* رمز عبور */}
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                رمز عبور
              </label>
              <div className="relative">
                <KeyRound className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-500/50" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  dir="ltr"
                  disabled={isLoading}
                  className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 pr-11 pl-11 text-left text-fg-primary placeholder:text-fg-muted outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  disabled={isLoading}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-500/50 hover:text-brand-500 transition disabled:opacity-50"
                >
                  {showPass ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* دکمه اصلی */}
            <button
              type="submit"
              disabled={isLoading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 hover:shadow-brand-500/40 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  در حال ورود...
                </>
              ) : (
                <>
                  ورود
                  <ArrowRight className="h-4 w-4 transition group-hover:-translate-x-1" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* متن پایین کارت */}
        <p className="mt-6 text-center text-xs text-fg-muted">
          با ورود، <span className="text-brand-500/80">قوانین و مقررات</span> را
          می‌پذیرید
        </p>
      </div>
    </div>
  );
}
