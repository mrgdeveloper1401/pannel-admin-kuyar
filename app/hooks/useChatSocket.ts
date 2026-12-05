// app/hooks/useChatSocket.ts
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { ChatMessageType } from "@/app/types/chat.type";
import { getWsBase } from "../utils/config";

interface UseChatSocketOptions {
  conversationId: number | string;
  token: string;
  onMessage?: (msg: ChatMessageType) => void;
}

export function useChatSocket({
  conversationId,
  token,
  onMessage,
}: UseChatSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 👈 callback را در ref نگه دار تا به connect وابسته نباشد
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  // 👈 connect دیگر به onMessage وابسته نیست
  const connect = useCallback(() => {
    if (!token || !conversationId) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    if (wsRef.current?.readyState === WebSocket.CONNECTING) return;

    const url = `${getWsBase()}/ws/chat/${conversationId}/?token=${encodeURIComponent(token)}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      setError(null);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.error) {
          setError(data.error);
          return;
        }
        const msg: ChatMessageType = data.message_data ?? data;
        onMessageRef.current?.(msg); // 👈 از ref
      } catch (e) {
        console.error("WS parse error", e);
      }
    };

    ws.onerror = () => setError("خطا در اتصال به سرور چت");

    ws.onclose = (event) => {
      setIsConnected(false);
      wsRef.current = null;

      if (event.code === 4001 || event.code === 4003) {
        setError(
          event.code === 4001
            ? "احراز هویت ناموفق"
            : "شما عضو این مکالمه نیستید",
        );
        return; // تلاش مجدد نکن
      }
    };
  }, [conversationId, token]); // 👈 onMessage حذف شد

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      // 👈 قبل از close، onclose را null کن تا reconnect تحریک نشود
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  const send = useCallback((content: string, messageFileIds: number[] = []) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) {
      setError("اتصال برقرار نیست");
      return false;
    }
    wsRef.current.send(
      JSON.stringify({ content, message_file_ids: messageFileIds }),
    );
    return true;
  }, []);

  return { isConnected, error, send };
}
