// app/dashboard/buildings/[id]/units/[unitId]/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, Home, Users, Car, Clock, Pencil } from "lucide-react";
import { baseurl } from "@/app/utils/config";
import {
  BuildingUnitType,
  MembershipType,
  ParkingSettingType,
  ParkingReservationType,
} from "@/app/types/buildign.type";
import DeleteMembershipButton from "@/app/components/dashboard/buildings/DeleteMembershipButton";
import DeleteReservationButton from "@/app/components/dashboard/buildings/DeleteReservationButton";
import ToggleMembershipStatus from "@/app/components/dashboard/buildings/ToggleMembershipStatus";

export default async function UnitDetailPage({
  params,
}: {
  params: Promise<{ id: string; unitId: string }>;
}) {
  const { id, unitId } = await params;
  const token = (await cookies()).get("access_token")?.value;
  const headers = { Authorization: `Bearer ${token}` };

  // دریافت اطلاعات واحد و زیرمجموعه‌ها به صورت همزمان
  const [unitRes, membershipsRes, parkingSettingRes, reservationsRes] =
    await Promise.all([
      fetch(
        `${baseurl}/admin/building/building/${id}/building_unit/${unitId}/`,
        { headers, cache: "no-store" },
      ),
      fetch(
        `${baseurl}/admin/building/building/${id}/building_unit/${unitId}/building_membership/`,
        { headers, cache: "no-store" },
      ),
      fetch(
        `${baseurl}/admin/building/building/${id}/building_unit/${unitId}/parking_setting/`,
        { headers, cache: "no-store" },
      ),
      fetch(
        `${baseurl}/admin/building/building/${id}/building_unit/${unitId}/parking_reservation/`,
        { headers, cache: "no-store" },
      ),
    ]);

  if (!unitRes.ok)
    return (
      <div className="text-rose-500 text-center mt-10">واحد یافت نشد.</div>
    );

  const unit: BuildingUnitType = await unitRes.json();

  // 👈 ۱. اصلاح خواندن ساکنین (چون پجینیشن ندارد)
  const membershipsRaw = membershipsRes.ok ? await membershipsRes.json() : [];
  const memberships: MembershipType[] = Array.isArray(membershipsRaw)
    ? membershipsRaw
    : membershipsRaw.results || [];

  // 👈 ۲. اصلاح خواندن تنظیمات پارکینگ (چون پجینیشن ندارد و OneToOne است)
  const parkingSettingRaw = parkingSettingRes.ok
    ? await parkingSettingRes.json()
    : [];
  const parkingSetting: ParkingSettingType | null = Array.isArray(
    parkingSettingRaw,
  )
    ? parkingSettingRaw.length > 0
      ? parkingSettingRaw[0]
      : null
    : parkingSettingRaw.results?.[0] || null;

  // 👈 ۳. رزروها (چون پجینیشن دارد و هم آرایه و هم آبجکت را هندل می‌کند)
  const reservationsRaw = reservationsRes.ok
    ? await reservationsRes.json()
    : [];
  const reservations: ParkingReservationType[] = Array.isArray(reservationsRaw)
    ? reservationsRaw
    : reservationsRaw.results || [];

  return (
    <div className="space-y-6">
      <Link
        href={`/dashboard/buildings/${id}`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به ساختمان
      </Link>

      {/* کارت اطلاعات واحد */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
            <Home className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              واحد {unit.unit_number}
            </h1>
            <p className="text-sm text-fg-secondary">
              طبقه {unit.floor} - متراژ {unit.area_sqm} متر مربع
            </p>
          </div>
        </div>
        <Link
          href={`/dashboard/buildings/${id}/units/${unitId}/edit`}
          className="flex items-center gap-2 rounded-lg border border-border-subtle px-3 py-1.5 text-sm text-fg-secondary hover:border-brand-500 hover:text-brand-500"
        >
          <Pencil className="h-4 w-4" /> ویرایش واحد
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* بخش ساکنین (Memberships) */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-brand-500">
              <Users className="h-5 w-5" />
              <h2 className="text-lg font-bold text-fg-primary">
                ساکنین ({memberships.length})
              </h2>
            </div>
            <Link
              href={`/dashboard/buildings/${id}/units/${unitId}/memberships/create`}
              className="text-xs font-bold text-brand-500 bg-brand-500/10 px-2 py-1 rounded hover:bg-brand-500/20"
            >
              + افزودن ساکن
            </Link>
          </div>
          <div className="space-y-3">
            {memberships.length > 0 ? (
              memberships.map((mem) => (
                <div
                  key={mem.id}
                  className="flex items-center justify-between p-3 border border-border-subtle rounded-xl bg-bg-primary/50"
                >
                  <div>
                    <p className="text-sm font-bold text-fg-primary">
                      ایدی کاربر : {mem.user_id}
                    </p>
                    <p className="text-xs text-fg-secondary">
                      نقش: {mem.role === "OWNER"
                        ? "مالک"
                        : mem.role === "TENANT"
                          ? "مستاجر"
                          : "مدیر"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* اعضای ساختمان */}
                    <ToggleMembershipStatus
                      buildingId={String(id)}
                      unitId={String(unitId)}
                      membershipId={mem.id}
                      currentStatus={mem.status}
                    />
                    <DeleteMembershipButton
                      buildingId={id}
                      unitId={unitId}
                      membershipId={mem.id}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-fg-muted">ساکنی ثبت نشده است.</p>
            )}
          </div>
        </div>

        {/* بخش تنظیمات پارکینگ (Parking Setting) */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-brand-500">
              <Car className="h-5 w-5" />
              <h2 className="text-lg font-bold text-fg-primary">
                تنظیمات پارکینگ
              </h2>
            </div>
            {!parkingSetting && (
              <Link
                href={`/dashboard/buildings/${id}/units/${unitId}/parking-setting/create`}
                className="text-xs font-bold text-brand-500 bg-brand-500/10 px-2 py-1 rounded hover:bg-brand-500/20"
              >
                + تنظیم پارکینگ
              </Link>
            )}
          </div>
          {parkingSetting ? (
            <div className="space-y-3">
              <div className="flex justify-between border-b border-border-subtle pb-2 text-sm">
                <span className="text-fg-secondary">
                  سهمیه پیش‌فرض هر واحد:
                </span>
                <span className="font-bold text-fg-primary">
                  {parkingSetting.default_spots_per_unit}
                </span>
              </div>
              <div className="flex justify-between border-b border-border-subtle pb-2 text-sm">
                <span className="text-fg-secondary">تعداد جایگاه مهمان:</span>
                <span className="font-bold text-fg-primary">
                  {parkingSetting.guest_spot_count}
                </span>
              </div>
              <div className="pt-2">
                <Link
                  href={`/dashboard/buildings/${id}/units/${unitId}/parking-setting/${parkingSetting.id}/edit`}
                  className="text-blue-500 text-xs hover:underline flex items-center gap-1"
                >
                  <Pencil className="h-3 w-3" /> ویرایش تنظیمات
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-sm text-fg-muted">
              تنظیمات پارکینگی برای این واحد ثبت نشده است.
            </p>
          )}
        </div>
      </div>

      {/* بخش رزروهای پارکینگ (Parking Reservations) */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-brand-500">
            <Clock className="h-5 w-5" />
            <h2 className="text-lg font-bold text-fg-primary">
              رزروهای پارکینگ ({reservations.length})
            </h2>
          </div>
        </div>

        {reservations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
                <tr>
                  <th className="px-4 py-3 font-medium">رزروکننده</th>
                  <th className="px-4 py-3 font-medium">شروع</th>
                  <th className="px-4 py-3 font-medium">پایان</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {reservations.map((res) => (
                  <tr
                    key={res.id}
                    className="transition hover:bg-bg-primary/50"
                  >
                    <td className="px-4 py-3 text-fg-primary font-mono">
                      {res.reserver_user_id} {res.is_guest && "(مهمان)"}
                    </td>
                    <td
                      className="px-4 py-3 text-fg-secondary text-xs"
                      dir="ltr"
                    >
                      {new Date(res.starts_at).toLocaleString("fa-IR")}
                    </td>
                    <td
                      className="px-4 py-3 text-fg-secondary text-xs"
                      dir="ltr"
                    >
                      {new Date(res.ends_at).toLocaleString("fa-IR")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                          res.status === "CONFIRMED"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : res.status === "COMPLETED"
                              ? "bg-blue-500/10 text-blue-500"
                              : "bg-rose-500/10 text-rose-500"
                        }`}
                      >
                        {res.status === "CONFIRMED"
                          ? "تأیید شده"
                          : res.status === "COMPLETED"
                            ? "پایان یافته"
                            : "لغو شده"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {/* فقط رزروهایی که لغو نشدند قابل حذف/لغو هستند */}
                      {res.status === "CONFIRMED" && (
                        <DeleteReservationButton
                          buildingId={id}
                          unitId={unitId}
                          reservationId={res.id}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-fg-muted">هیچ رزروی ثبت نشده است.</p>
        )}
      </div>
    </div>
  );
}
