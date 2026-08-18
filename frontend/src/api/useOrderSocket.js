import { useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { API_BASE_URL } from "./client";

/**
 * Subscribes to a STOMP topic for real-time order notifications.
 * topic examples: "/topic/admin", "/topic/shop/3", "/topic/delivery/5", "/topic/customer/7"
 */
export default function useOrderSocket(topic, onMessage) {
  const clientRef = useRef(null);

  useEffect(() => {
    if (!topic) return;

    const createSockJS = () => {
      const Sock = typeof SockJS === "function" ? SockJS : SockJS.default;
      return new Sock(`${API_BASE_URL}/ws`);
    };

    const stompClient = new Client({
      webSocketFactory: createSockJS,
      reconnectDelay: 4000,
      onConnect: () => {
        stompClient.subscribe(topic, (message) => {
          try {
            const payload = JSON.parse(message.body);
            onMessage(payload);
          } catch (e) {
            console.error("Failed to parse websocket message", e);
          }
        });
      },
    });

    stompClient.activate();
    clientRef.current = stompClient;

    return () => {
      stompClient.deactivate();
    };
  }, [topic]);
}
