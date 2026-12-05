// app/types/chat.type.ts
export interface ChatMessageType {
  id: number;
  conversation: number;
  sender_user_id: number;
  content: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  message_files?: UploadedFileType[];
}

export interface MessageFileType {
  id: number;
  media_type: string | null;
  media_size: number;
  message_file: {
    id: number;
    message_file: string; // URL
    media_type: string | null;
    media_size: number;
  };
}

export interface ConversationType {
  id: number;
  title: string;
  building_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UploadedFileType {
  id: number;
  message_file: {
    id: number;
    message_file: string; // URL
    media_type: string | null;
    media_size: number;
  } | null;
  media_type: string | null;
  media_size: number;
}
