import { useEffect, useRef } from "react";
import { useAuth } from "../../access/GlobalAuthProvider";
import { getMatchWebSocketUrl } from "../../utils/matchWebSocket";

export const useDisplaySocket = (onMessage?: (data: any) => void) => {
  const socketRef = useRef<WebSocket | null>(null);
  const { user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (userId === undefined) return;

    if (
      socketRef.current?.readyState === WebSocket.OPEN ||
      socketRef.current?.readyState === WebSocket.CONNECTING
    )
      return;

    socketRef.current = new WebSocket(getMatchWebSocketUrl(userId));

    socketRef.current.onopen = () => {
      socketRef.current?.send(JSON.stringify({ type: "DISPLAY_READY" }));
    };

    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage?.(data);
    };

    return () => {
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [userId]);

  return socketRef;
};
