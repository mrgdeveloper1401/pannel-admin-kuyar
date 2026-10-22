// app/not-found.tsx
import Link from "next/link";
import { Compass, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-4 text-center transition-colors duration-300 relative overflow-hidden">
      {/* افکت نورانی پس‌زمینه با رنگ برند (بنفش) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-brand-400/10 blur-3xl" />
      </div>

      <div className="relative z-10">
        {/* آیکون با گرادیانت برند */}
        <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-2xl shadow-brand-500/30">
          <Compass className="h-10 w-10 text-white" />
        </div>

        {/* متن 404 با گرادیانت برند */}
        <p className="text-7xl font-black bg-gradient-to-l from-brand-400 to-brand-600 bg-clip-text text-transparent">
          404
        </p>

        <h1 className="mt-4 text-2xl font-bold text-fg-primary">
          صفحه‌ای که دنبالش بودی پیدا نشد
        </h1>

        <p className="mt-3 max-w-md text-sm leading-7 text-fg-secondary">
          شاید آدرس اشتباه وارد شده یا این صفحه حذف شده باشد. می‌تونی به داشبورد
          برگردی.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center sm:flex-row">
          {/* دکمه اصلی با رنگ برند */}
          <div className="flex gap-3">
            <Link
              href="/"
              className="group flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 hover:brightness-110"
            >
              <Home className="h-4 w-4" />
              صفحه‌ی اصلی
            </Link>

            {/* دکمه ثانویه با استایل شیشه‌ای/بوردر برند */}
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl border border-border-base bg-bg-secondary px-6 py-3 text-sm text-fg-secondary transition hover:border-brand-500/50 hover:bg-brand-500/10 hover:text-brand-500"
            >
              داشبورد من
              <ArrowLeft className="h-4 w-4" />{" "}
              {/* تغییر جهت فلش برای راست‌چین بودن */}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
