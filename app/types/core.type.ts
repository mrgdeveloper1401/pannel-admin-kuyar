// app/types/core.type.ts
export type DashboardStats = {
  user_count: number;
  payment_count: number;
  post_count: number;
  building_count: number;
};

export type PublicNotificationType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  title: string;
  description: string;
  link: string;
  building_id: number | null;
  neighborhood_id: number | null;
};

export type PublicNotificationsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: PublicNotificationType[];
};
