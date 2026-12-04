// app/dashboard/buildings/[id]/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  MapPin,
  Plus,
  Pencil,
  Flag,
  Eye,
  MessageSquare,
} from "lucide-react";
import { baseurl } from "@/app/utils/config";
import BuildingMap from "@/app/components/dashboard/buildings/BuildingMap";
import DeleteUnitButton from "@/app/components/dashboard/buildings/DeleteUnitButton";
import DeleteRedFlagButton from "@/app/components/dashboard/buildings/DeleteRedFlagButton";
import ToggleRedFlagStatus from "@/app/components/dashboard/buildings/ToggleRedFlagStatus";
import { BuildingUnitType, RedFlagType } from "@/app/types/buildign.type";
import CreateConversationButton from "@/app/components/dashboard/conversations/CreateConversationButton";

export default async function BuildingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;

  const headers = { Authorization: `Bearer ${token}` };

  const [buildingRes, unitsRes, redFlagsRes] = await Promise.all([
    fetch(`${baseurl}/admin/building/building/${id}/`, {
      headers,
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/building/building/${id}/building_unit/`, {
      headers,
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/building/building/${id}/red_flag/`, {
      headers,
      cache: "no-store",
    }),
  ]);

  if (!buildingRes.ok)
    return (
      <div className="text-rose-500 text-center mt-10">ساختمان یافت نشد.</div>
    );

  const building = await buildingRes.json();
  const units: BuildingUnitType[] = unitsRes.ok ? await unitsRes.json() : [];
  const redFlags: RedFlagType[] = redFlagsRes.ok
    ? await redFlagsRes.json()
    : [];

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/buildings"
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به لیست
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* اطلاعات ساختمان */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-12 w-12 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-fg-primary">
                {building.name}
              </h1>
              <p className="text-sm text-fg-secondary font-mono" dir="ltr">
                {building.postal_code}
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <span className="text-fg-secondary">آدرس:</span>
              <span className="text-fg-primary font-medium">
                {building.address}
              </span>
            </div>
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <span className="text-fg-secondary">تعداد طبقات:</span>
              <span className="text-fg-primary font-medium">
                {building.total_floors}
              </span>
            </div>
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <span className="text-fg-secondary">تعداد واحدها:</span>
              <span className="text-fg-primary font-medium">
                {building.total_units}
              </span>
            </div>
            <div className="flex justify-between border-b border-border-subtle pb-2">
              <span className="text-fg-secondary">شناسه سازنده:</span>
              <span className="text-fg-primary font-medium font-mono">
                {building.creator_user_id}
              </span>
            </div>
          </div>
        </div>

        {/* نقشه */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-4 text-brand-500">
            <MapPin className="h-5 w-5" />
            <h2 className="text-lg font-bold">موقعیت مکانی</h2>
          </div>
          <div className="flex-1 min-h-[250px]">
            <BuildingMap lat={building.latitude} lng={building.longitude} />
          </div>
        </div>
      </div>

      {/* 👈 لینک به مکالمات */}
      <Link
        href={`/dashboard/buildings/${id}/conversations`}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-500/10 px-4 py-2 text-sm font-bold text-brand-500 transition hover:bg-brand-500/20"
      >
        <MessageSquare className="h-4 w-4" />
        مکالمات ساختمان
      </Link>

      {/* جدول واحدها */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-fg-primary">
            واحدهای ساختمان ({units.length})
          </h2>
          <Link
            href={`/dashboard/buildings/${id}/units/create`}
            className="flex items-center gap-1 rounded-lg bg-brand-500/10 px-3 py-1.5 text-sm font-bold text-brand-500 transition hover:bg-brand-500/20"
          >
            <Plus className="h-4 w-4" />
            افزودن واحد
          </Link>
        </div>

        {units.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
                <tr>
                  <th className="px-4 py-3 font-medium">شماره واحد</th>
                  <th className="px-4 py-3 font-medium">طبقه</th>
                  <th className="px-4 py-3 font-medium">متراژ (متر مربع)</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {units.map((unit) => (
                  <tr
                    key={unit.id}
                    className="transition hover:bg-bg-primary/50"
                  >
                    <td className="px-4 py-3 font-bold text-fg-primary">
                      {unit.unit_number}
                    </td>
                    <td className="px-4 py-3 text-fg-secondary">
                      {unit.floor}
                    </td>
                    <td className="px-4 py-3 text-fg-secondary" dir="ltr">
                      {unit.area_sqm}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          unit.is_active
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-rose-500/10 text-rose-500"
                        }`}
                      >
                        {unit.is_active ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-5">
                        {/* 👈 دکمه مشاهده جزئیات واحد (ساکنین، پارکینگ و ...) */}
                        <Link
                          href={`/dashboard/buildings/${id}/units/${unit.id}`}
                          className="flex items-center gap-1 text-xs text-brand-500 hover:underline"
                          title="مشاهده جزئیات واحد"
                        >
                          <Eye className="h-3.5 w-3.5" /> جزئیات
                        </Link>

                        <Link
                          href={`/dashboard/buildings/${id}/units/${unit.id}/edit`}
                          className="text-blue-500 hover:underline"
                          title="ویرایش واحد"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <DeleteUnitButton buildingId={id} unitId={unit.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-fg-muted">واحدی ثبت نشده است.</p>
        )}
      </div>

      {/* 👈 بخش جدید: گزارش‌های تخلف (Red Flags) */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-brand-500">
            <Flag className="h-5 w-5" />
            <h2 className="text-lg font-bold text-fg-primary">
              گزارش‌های تخلف ({redFlags.length})
            </h2>
          </div>
          <Link
            href={`/dashboard/buildings/${id}/red-flags/create`}
            className="flex items-center gap-1 rounded-lg bg-brand-500/10 px-3 py-1.5 text-sm font-bold text-brand-500 transition hover:bg-brand-500/20"
          >
            <Plus className="h-4 w-4" />
            افزودن گزارش
          </Link>
        </div>

        {redFlags.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
                <tr>
                  <th className="px-4 py-3 font-medium">علت (Reason)</th>
                  <th className="px-4 py-3 font-medium">شدت</th>
                  <th className="px-4 py-3 font-medium">بررسی شده</th>
                  <th className="px-4 py-3 font-medium">اعتبار</th>
                  <th className="px-4 py-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {redFlags.map((flag) => (
                  <tr
                    key={flag.id}
                    className="transition hover:bg-bg-primary/50"
                  >
                    <td className="px-4 py-3">
                      <div className="font-bold text-fg-primary">
                        {flag.reason}
                      </div>
                      <div className="text-xs text-fg-secondary line-clamp-1 max-w-[200px]">
                        {flag.description}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-fg-primary">
                      {flag.severity}
                    </td>
                    <td className="px-4 py-3">
                      <ToggleRedFlagStatus
                        buildingId={id}
                        flagId={flag.id}
                        field="is_reviewed"
                        currentValue={flag.is_reviewed}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <ToggleRedFlagStatus
                        buildingId={id}
                        flagId={flag.id}
                        field="is_valid"
                        currentValue={flag.is_valid}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/dashboard/buildings/${id}/red-flags/${flag.id}/edit`}
                          className="text-blue-500 hover:underline"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <DeleteRedFlagButton buildingId={id} flagId={flag.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-fg-muted">
            هیچ گزارش تخلفی برای این ساختمان ثبت نشده است.
          </p>
        )}
      </div>
    </div>
  );
}
