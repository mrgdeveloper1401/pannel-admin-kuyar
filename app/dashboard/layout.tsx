// app/dashboard/layout.tsx
import Link from "next/link";
import { Sparkles, LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth.action"; // 👈 ایمپورت سرور اکشن

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg-primary transition-colors duration-300">
      <header className="sticky top-0 z-40 border-b border-border-base bg-bg-primary/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-md shadow-brand-500/20 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            <span className="text-xl font-black bg-gradient-to-l from-brand-400 to-brand-600 bg-clip-text text-transparent">
              کوی یار
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {/* استفاده از فرم برای اجرای سرور اکشن */}
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/20 text-red-500/70 transition hover:bg-red-500/10 hover:text-red-500"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6">{children}</main>
    </div>
  );
}