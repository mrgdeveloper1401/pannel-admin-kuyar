// app/page.tsx
import Link from "next/link";
import { ArrowLeft, ShieldCheck, LayoutDashboard, Lock } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-4 transition-colors duration-300 relative overflow-hidden">
      {/* هاله‌های نوری بنفش در پس‌زمینه */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[30rem] w-[30rem] rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-[30rem] w-[30rem] rounded-full bg-brand-400/10 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md text-center">
        {/* لوگو */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-xl shadow-brand-500/30">
          <ShieldCheck className="h-10 w-10 text-white" />
        </div>

        <h1 className="text-3xl font-black text-fg-primary sm:text-4xl">
          پنل مدیریت کوی‌یار
        </h1>
        <p className="mt-4 text-sm leading-7 text-fg-secondary">
          به پنل مدیریت خوش آمدید. برای دسترسی به بخش‌های مختلف سیستم (کاربران،
          ساختمان‌ها، پرداخت‌ها و ...) وارد حساب کاربری خود شوید.
        </p>

        {/* دکمه‌ها */}
        <div className="mt-10 flex flex-col gap-3">
          <Link
            href="/dashboard/login"
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3.5 font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 active:scale-[0.98]"
          >
            <Lock className="h-4 w-4" />
            ورود به پنل
            <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" />
          </Link>

          <Link
            href="/dashboard"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-base bg-bg-secondary py-3.5 font-medium text-fg-secondary transition hover:border-brand-500/50 hover:bg-brand-500/5 hover:text-brand-500"
          >
            <LayoutDashboard className="h-4 w-4" />
            رفتن به داشبورد
          </Link>
        </div>

        {/* فوتر */}
        <p className="mt-12 text-xs text-fg-muted">
          © {new Date().getFullYear()} کوی‌یار - تمامی حقوق محفوظ است.
        </p>
      </div>
    </main>
  );
}
