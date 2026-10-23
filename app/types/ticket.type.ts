// app/types/tickets.type.ts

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
  assigned_staff_user_id: number | null;
  resolved_at: string | null;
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
