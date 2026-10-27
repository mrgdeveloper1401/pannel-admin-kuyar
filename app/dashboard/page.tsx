// app/dashboard/page.tsx
import {
  Users,
  CreditCard,
  FileText,
  Building2,
  MessageSquare,
  ShoppingBag,
  Bell,
  ArrowLeft,
  LayoutGrid,
} from "lucide-react";
import { StatCard } from "../components/dashboard/StatCard";
import { getDashboardStats } from "../services/core.services";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  if (!stats) {
    return (
      <div className="flex h-64 items-center justify-center text-fg-secondary">
        خطا در دریافت اطلاعات داشبورد. لطفاً صفحه را رفرش کنید.
      </div>
    );
  }

  // لیست دسترسی‌های سریع بر اساس سرویس‌های بک‌اند
  const quickLinks = [
    {
      title: "کاربران",
      href: "/dashboard/users",
      icon: Users,
    },
    {
      title: "ساختمان‌ها",
      href: "/dashboard/buildings",
      icon: Building2,
    },
    {
      title: "تیکت‌های پشتیبانی",
      href: "/dashboard/tickets",
      icon: MessageSquare, // از lucide-react ایمپورت شود
    },
    // {
    //   title: "مشترکین",
    //   href: "/dashboard/subscribers",
    //   icon: UserPlus,
    // },
    {
      title: "پست‌ها",
      href: "/dashboard/posts",
      icon: FileText,
    },
    {
      title: "مارکت پلیس",
      href: "/dashboard/marketplace",
      icon: ShoppingBag,
    },
    {
      title: "پرداخت‌ها",
      href: "/dashboard/payments",
      icon: CreditCard,
    },
    {
      title: "اعلانات عمومی",
      href: "dashboard/core/public_notifications",
      icon: Bell
    }
  ];

  return (
    <div className="space-y-8">
      {/* سرصفحه */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-fg-primary">داشبورد</h1>
          <p className="mt-1 text-sm text-fg-secondary">
            خوش آمدید! نمای کلی از وضعیت سیستم.
          </p>
        </div>
      </div>

      {/* کارت‌های آمار */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="تعداد کاربران"
          value={stats.user_count}
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="تعداد پرداخت‌ها"
          value={stats.payment_count}
          icon={CreditCard}
          tone="emerald"
        />
        <StatCard
          label="تعداد پست‌ها"
          value={stats.post_count}
          icon={FileText}
          tone="blue"
        />
        <StatCard
          label="تعداد ساختمان‌ها"
          value={stats.building_count}
          icon={Building2}
          tone="amber"
        />
      </div>

      {/* بخش دسترسی سریع */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ستون سمت راست: دسترسی‌های سریع (اشغال ۲ ستون از ۳ ستون) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
            <div className="mb-5 flex items-center gap-2">
              <LayoutGrid className="h-5 w-5 text-brand-500" />
              <h2 className="text-lg font-bold text-fg-primary">دسترسی سریع</h2>
            </div>

            {/* گرید ۳ ستونه برای دسترسی‌ها */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {quickLinks.map((link) => (
                <Link
                  key={link.title}
                  href={link.href}
                  className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border-subtle p-4 text-fg-secondary transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
                >
                  <link.icon className="h-6 w-6" />
                  <span className="text-xs font-bold">{link.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ستون سمت چپ: راهنمای سیستم */}
        <div className="flex flex-col rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div>
            <h2 className="mb-3 text-lg font-bold text-fg-primary">
              راهنمای سیستم
            </h2>
            <p className="text-sm leading-7 text-fg-secondary">
              به پنل مدیریت کوی‌یار خوش آمدید. از این بخش می‌توانید به تمامی
              سرویس‌های بک‌اند (کاربران، ساختمان‌ها، مارکت پلیس و ...) دسترسی
              داشته باشید.
            </p>
          </div>

          <div className="mt-auto border-t border-border-subtle pt-5">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-medium text-brand-500 transition hover:text-brand-600"
            >
              <ArrowLeft className="h-4 w-4" />
              مشاهده سایت اصلی
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
