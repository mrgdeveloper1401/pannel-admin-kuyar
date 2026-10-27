// app/types/feed.type.ts

export type PostType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  author_user_id: number;
  scope: "BUILDING" | "NEIGHBORHOOD";
  building_id: number | null;
  neighborhood_id: number | null;
  content: string;
  images: string[] | null;
};

export type PostsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: PostType[];
};

export type CommentType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  post: number;
  author_user_id: number;
  parent: number | null;
  content: string;
};

export type CommentsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: CommentType[];
};

export type ReactionType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  post: number;
  user_id: number;
  reaction_type: "LIKE" | "CLAP" | "WARN";
};

export type ReactionsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: ReactionType[];
};

export type PostReportType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  post: number;
  user_id: number;
  title: string;
  description: string;
};

export type PostReportsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: PostReportType[];
};