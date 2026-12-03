// app/dashboard/users/[id]/page.tsx
import { cookies } from "next/headers";
import {
  User,
  MapPin,
  ShieldCheck,
  Bell,
  ArrowRight,
  Mail,
  Phone,
  AlertCircle,
  Plus,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import {
  UserAddressType,
  UserDetailsResponse,
  UserNotificationType,
  UserVerifyType,
} from "@/app/types/users.type";
import { baseurl } from "@/app/utils/config";
import DeleteAddressButton from "@/app/components/dashboard/user_adress/DeleteAddressButton";
import DeleteNotificationButton from "@/app/components/dashboard/notifications/DeleteNotificationButton";

// یک تابع کمکی برای جلوگیری از خطای JSON parse
async function safeJsonFetch(url: string, headers: Record<string, string>) {
  try {
    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) return null; // اگر 404 یا 500 بود، null برمی‌گردانیم
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

// دریافت اطلاعات کاربر و زیرمجموعه‌ها
async function getUserDetails(id: string): Promise<UserDetailsResponse> {
  const token = (await cookies()).get("access_token")?.value;
  const headers = { Authorization: `Bearer ${token}` };
  const base = `${baseurl}/admin/auth/users/${id}/`;

  // اجرای همزمان درخواست‌ها برای سرعت بیشتر
  const [userData, addressData, verifyData, notifData] = await Promise.all([
    safeJsonFetch(base, headers),
    safeJsonFetch(`${base}user_address/`, headers),
    safeJsonFetch(`${base}user_verify/`, headers),
    safeJsonFetch(`${base}notification/`, headers),
  ]);

  // اگر اطلاعات اصلی کاربر نیومد، ارور می‌دهیم
  if (!userData) {
    throw new Error("کاربر یافت نشد");
  }

  return {
    user: userData,
    addresses: addressData?.results || [],
    verify: verifyData?.results || [],
    notifications: notifData?.results || [],
  };
}

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let data: UserDetailsResponse;

  try {
    data = await getUserDetails(id);
  } catch (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-fg-secondary">
        <AlertCircle className="h-10 w-10 text-rose-500 mb-2" />
        <p>خطا در دریافت اطلاعات کاربر. لطفاً از وجود کاربر مطمئن شوید.</p>
        <Link
          href="/dashboard/users"
          className="mt-4 text-brand-500 hover:underline"
        >
          بازگشت به لیست کاربران
        </Link>
      </div>
    );
  }

  const { user, addresses, verify, notifications } = data;

  return (
    <div className="space-y-6">
      {/* هدر بازگشت */}
      <div>
        <Link
          href="/dashboard/users"
          className="inline-flex items-center gap-2 text-sm text-fg-secondary transition hover:text-brand-500"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت به لیست کاربران
        </Link>
      </div>

      {/* کارت پروفایل کاربر */}
      <div className="flex flex-col gap-6 rounded-2xl border border-border-subtle bg-bg-secondary p-6 sm:flex-row sm:items-center sm:justify-between">
        {/* بخش راست: آواتار + نام + تماس */}
        <div className="flex items-center gap-6">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-brand-500">
            <User className="h-10 w-10" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-fg-primary">
              {user.first_name || user.last_name
                ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
                : "بدون نام"}
            </h1>
            <div
              className="flex items-center gap-2 text-sm text-fg-secondary"
              dir="ltr"
            >
              <Phone className="h-4 w-4" />
              <span className="font-mono">{user.phone}</span>
            </div>
            {user.email && (
              <div
                className="flex items-center gap-2 text-sm text-fg-muted"
                dir="ltr"
              >
                <Mail className="h-4 w-4" />
                <span>{user.email}</span>
              </div>
            )}
          </div>
        </div>

        {/* بخش چپ: وضعیت‌ها */}
        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          {/* نقش */}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-500">
            <ShieldCheck className="h-3.5 w-3.5" />
            {user.role === "manager" ? "مدیر ساختمان" : "ساکن/کاربر"}
          </span>

          {/* تأیید شده / نشده */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              user.is_verified
                ? "bg-emerald-500/10 text-emerald-500"
                : "bg-amber-500/10 text-amber-500"
            }`}
          >
            {user.is_verified ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                تأیید شده
              </>
            ) : (
              <>
                <AlertCircle className="h-3.5 w-3.5" />
                تأیید نشده
              </>
            )}
          </span>

          {/* فعال / غیرفعال */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              user.is_active
                ? "bg-emerald-500/10 text-emerald-500"
                : "bg-rose-500/10 text-rose-500"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                user.is_active ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
            {user.is_active ? "فعال" : "غیرفعال"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* آدرس‌ها */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-brand-500">
              <MapPin className="h-5 w-5" />
              <h2 className="text-lg font-bold">
                آدرس‌ها ({addresses.length})
              </h2>
            </div>
            {/* دکمه افزودن آدرس */}
            <Link
              href={`/dashboard/users/${id}/address/create`}
              className="flex items-center gap-1 rounded-lg bg-brand-500/10 px-2 py-1 text-xs font-bold text-brand-500 transition hover:bg-brand-500/20"
            >
              <Plus className="h-3.5 w-3.5" />
              افزودن
            </Link>
          </div>

          <div className="space-y-3">
            {addresses.length > 0 ? (
              addresses.map((addr: UserAddressType) => (
                <div
                  key={addr.id}
                  className="group relative rounded-xl border border-border-subtle p-4 transition hover:border-brand-500/30"
                >
                  <p className="font-bold text-fg-primary">{addr.title}</p>
                  <p className="mt-1 text-xs text-fg-secondary leading-6">
                    {addr.address_line}
                  </p>
                  <p className="mt-2 text-xs text-fg-muted font-mono" dir="ltr">
                    کد پستی: {addr.postal_code}
                  </p>

                  {/* دکمه‌های عملیات آدرس (فقط در هاور نمایش داده می‌شوند) */}
                  <div className="mt-3 flex items-center gap-2 border-t border-border-subtle pt-3">
                    <Link
                      href={`/dashboard/users/${id}/address/${addr.id}/edit`}
                      className="text-xs font-medium text-blue-500 hover:underline"
                    >
                      ویرایش
                    </Link>
                    <span className="text-fg-muted">|</span>
                    <DeleteAddressButton userId={id} addressId={addr.id} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-fg-muted">آدرسی ثبت نشده است.</p>
            )}
          </div>
        </div>

        {/* احراز هویت سامانه شاهکار */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="mb-4 flex items-center gap-2 text-brand-500">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-lg font-bold">احراز هویت سامانه شاهکار</h2>
          </div>
          <div className="space-y-3">
            {verify.length > 0 ? (
              verify.map((v: UserVerifyType) => (
                <div
                  key={v.id}
                  className="rounded-xl border border-border-subtle p-4"
                >
                  <p className="text-xs text-fg-secondary">کد ملی:</p>
                  <p className="mt-1 font-mono font-bold text-fg-primary">
                    {v.nation_code}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${v.is_verify_phone_and_nation_code ? "bg-emerald-500" : "bg-rose-500"}`}
                    />
                    <span className="text-xs text-fg-secondary">
                      {v.is_verify_phone_and_nation_code
                        ? "تأیید شده"
                        : "در انتظار تأیید"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-fg-muted">
                اطلاعات هویتی ثبت نشده است.
              </p>
            )}
          </div>
        </div>

        {/* اعلان‌ها */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-brand-500">
              <Bell className="h-5 w-5" />
              <h2 className="text-lg font-bold">
                اعلان‌ها ({notifications.length})
              </h2>
            </div>
            {/* دکمه افزودن اعلان */}
            <Link
              href={`/dashboard/users/${id}/notification/create`}
              className="flex items-center gap-1 rounded-lg bg-brand-500/10 px-2 py-1 text-xs font-bold text-brand-500 transition hover:bg-brand-500/20"
            >
              <Plus className="h-3.5 w-3.5" />
              افزودن
            </Link>
          </div>

          <div className="space-y-3">
            {notifications.length > 0 ? (
              notifications.map((n: UserNotificationType) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-border-subtle p-4 transition hover:border-brand-500/30"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-fg-primary">
                      {n.title}
                    </p>
                    {!n.is_read && (
                      <span className="h-2 w-2 rounded-full bg-brand-500" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-fg-secondary line-clamp-2">
                    {n.content}
                  </p>

                  {/* دکمه‌های عملیات اعلان */}
                  <div className="mt-3 flex items-center gap-2 border-t border-border-subtle pt-3">
                    <Link
                      href={`/dashboard/users/${id}/notification/${n.id}/edit`}
                      className="text-xs font-medium text-blue-500 hover:underline"
                    >
                      ویرایش
                    </Link>
                    <span className="text-fg-muted">|</span>
                    <DeleteNotificationButton
                      userId={id}
                      notificationId={n.id}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-fg-muted">اعلانی وجود ندارد.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
