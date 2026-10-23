// app/types/marketplace.type.ts

export type CategoryType = {
  id: number;
  is_active: boolean;
  title: string;
  slug: string;
  parent: number | null;
};

export type BusinessType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  owner_user_id: number;
  category: number;
  neighborhood_id: number;
  title: string;
  description: string;
  poster: object; // از نوع JSON
  cover_images: string[] | null;
  status: "PENDING" | "ACTIVE" | "SUSPENDED";
  rating_avg: number;
  rating_count: number;
  is_top_neighborhood: boolean;
  discoverable_in_neighbors: boolean;
};

export type BusinessesResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: BusinessType[];
};

export type RequestType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  business: number;
  requester_user_id: number;
  neighborhood_id: number;
  description: string;
  status:
    | "SUBMITTED"
    | "ACCEPTED"
    | "REJECTED"
    | "SCHEDULED"
    | "COMPLETED"
    | "CANCELLED";
  agreed_price: number | null;
  scheduled_start: string | null;
  scheduled_end: string | null;
  requester_completed_at: string | null;
  business_completed_at: string | null;
  completed_at: string | null;
  rejected_reason: string;
};

export type ConversationType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  business: number;
  resident_user_id: number;
};

export type ReviewType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  request: number;
  reviewer_user_id: number;
  target: "BUSINESS" | "RESIDENT";
  rating: number;
  comment: string;
};

export type MessageType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  conversation: number;
  author_user_id: number;
  body: string;
  quoted_price: number | null;
};

export type MessagesResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: MessageType[];
};

// app/types/marketplace.type.ts

// ... (تایپ‌های قبلی)

export type ScheduleProposalType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  request: number;
  proposed_by_user_id: number;
  kind: "INITIAL" | "CHANGE";
  starts_at: string;
  ends_at: string;
  detail: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
};

export type ProposalsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: ScheduleProposalType[];
};
