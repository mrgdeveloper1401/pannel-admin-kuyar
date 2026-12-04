// app/types/tickets.type.ts


export const CATEGORIES = [
  { value: "PARKING_QUOTA", label: "اعتراض به تعداد پارکینگ" },
  { value: "PARKING_RESERVATION", label: "اعتراض به رزرو" },
  { value: "PARKING_ISSUE", label: "مشکل جایگاه پارک" },
  { value: "BUILDING", label: "مشکلات مربوط به ساختمان" },
  { value: "OTHER", label: "سایر" },
];

export const STATUSES = [
  { value: "OPEN", label: "باز" },
  { value: "IN_PROGRESS", label: "در حال بررسی" },
  { value: "WAITING_USER", label: "منتظر کاربر" },
  { value: "RESOLVED", label: "حل شده" },
  { value: "CLOSED", label: "بسته" },
];

export type SupportTicketType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  requester_user_id: number;
  unit: number | null;
  category: string;
  subject: string;
  status: string;
  // assigned_staff_user_id: number | null;
  // resolved_at: string | null;
};

export type SupportTicketsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: SupportTicketType[];
};

export type SupportTicketMessageType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  ticket: number;
  author_user_id: number;
  body: string;
};

export type SupportTicketMessagesResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: SupportTicketMessageType[];
};
