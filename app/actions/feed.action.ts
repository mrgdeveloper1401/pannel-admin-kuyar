// app/actions/feed.action.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { baseurl } from "../utils/config";

export async function deleteCommentAction(postId: string, commentId: number) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/feed/post/${postId}/comments/${commentId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) return { error: "خطا در حذف کامنت" };

    revalidatePath(`/dashboard/posts/${postId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function deleteReactionAction(postId: string, reactionId: number) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/feed/post/${postId}/reaction/${reactionId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) return { error: "خطا در حذف ری‌اکشن" };

    revalidatePath(`/dashboard/posts/${postId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function deletePostReportAction(postId: string, reportId: number) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/feed/post/${postId}/post_report/${reportId}/`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!res.ok) return { error: "خطا در حذف گزارش" };

    revalidatePath(`/dashboard/posts/${postId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function createPostReportAction(
  postId: string,
  payload: { title: string; description: string; user_id: number },
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/feed/post/${postId}/post_report/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) {
      const errData = await res.json();
      return { error: errData.detail || "خطا در ثبت گزارش" };
    }

    revalidatePath(`/dashboard/posts/${postId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function updatePostAction(
  postId: string,
  payload: {
    content?: string;
    is_active?: boolean;
    scope?: string;
    neighborhood_id?: number;
    building_id?: number;
  },
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(`${baseurl}/admin/feed/post/${postId}/`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errData = await res.json();
      return { error: errData.detail || "خطا در ویرایش پست" };
    }

    revalidatePath(`/dashboard/posts/${postId}`);
    revalidatePath(`/dashboard/posts`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

// ۱. اکشن ایجاد کامنت
export async function createCommentAction(
  postId: string,
  payload: { content: string; parent?: number | null },
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(`${baseurl}/admin/feed/post/${postId}/comments/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errData = await res.json();
      return { error: errData.detail || "خطا در ثبت کامنت" };
    }

    revalidatePath(`/dashboard/posts/${postId}/comments`);
    revalidatePath(`/dashboard/posts/${postId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

// ۲. اکشن ویرایش کامنت
export async function updateCommentAction(
  postId: string,
  commentId: number,
  payload: { content: string; is_active?: boolean },
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/feed/post/${postId}/comments/${commentId}/`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) return { error: "خطا در ویرایش کامنت" };

    revalidatePath(`/dashboard/posts/${postId}/comments`);
    revalidatePath(`/dashboard/posts/${postId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}

export async function updatePostReportAction(
  postId: string,
  reportId: number,
  payload: { title: string; description: string },
) {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return { error: "توکن یافت نشد" };

  try {
    const res = await fetch(
      `${baseurl}/admin/feed/post/${postId}/post_report/${reportId}/`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    if (!res.ok) return { error: "خطا در ویرایش گزارش" };

    revalidatePath(`/dashboard/posts/${postId}/reports`);
    revalidatePath(`/dashboard/posts/${postId}`);
    return { success: true };
  } catch (error) {
    return { error: "خطا در ارتباط با سرور" };
  }
}
