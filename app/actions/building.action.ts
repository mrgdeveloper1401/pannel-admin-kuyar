// app/actions/building.action.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { baseurl } from "../utils/config";

export async function deleteBuildingAction(buildingId: number) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/building/building/${buildingId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) return { error: "خطا در حذف ساختمان" };

    revalidatePath("/dashboard/buildings");
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function deleteBuildingUnitAction(
  buildingId: string,
  unitId: number,
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/building/building/${buildingId}/building_unit/${unitId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) return { error: "خطا در حذف واحد" };

    revalidatePath(`/dashboard/buildings/${buildingId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function toggleRedFlagStatusAction(
  buildingId: string,
  flagId: number,
  field: "is_reviewed" | "is_valid",
  newValue: boolean,
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/building/building/${buildingId}/red_flag/${flagId}/`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ [field]: newValue }),
      },
    );

    if (!res.ok) return { error: "خطا در تغییر وضعیت" };

    revalidatePath(`/dashboard/buildings/${buildingId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function deleteRedFlagAction(buildingId: string, flagId: number) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/building/building/${buildingId}/red_flag/${flagId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) return { error: "خطا در حذف گزارش" };

    revalidatePath(`/dashboard/buildings/${buildingId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function deleteMembershipAction(
  buildingId: string,
  unitId: string,
  membershipId: number,
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/building/building/${buildingId}/building_unit/${unitId}/building_membership/${membershipId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    if (!res.ok) return { error: "خطا در حذف ساکن" };
    revalidatePath(`/dashboard/buildings/${buildingId}/units/${unitId}`);
    return { success: true };
  } catch (e) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function deleteReservationAction(
  buildingId: string,
  unitId: string,
  reservationId: number,
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/admin/building/building/${buildingId}/building_unit/${unitId}/parking_reservation/${reservationId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    if (!res.ok) return { error: "خطا در حذف رزرو" };
    revalidatePath(`/dashboard/buildings/${buildingId}/units/${unitId}`);
    return { success: true };
  } catch (e) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function updateMembershipStatusAction(
  buildingId: string,
  unitId: string,
  membershipId: number,
  newStatus: "APPROVED" | "PENDING",
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/building/building/${buildingId}/building_unit/${unitId}/building_membership/${membershipId}/`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      },
    );

    if (!res.ok) {
      return { error: "خطا در تغییر وضعیت ساکن" };
    }

    revalidatePath(`/dashboard/buildings/${buildingId}/units/${unitId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}
