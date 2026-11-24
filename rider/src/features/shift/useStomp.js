import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import { WS_URL } from "@/config";
import { authApi } from "@/api/rider";

/**
 * One STOMP connection while `enabled`. The handshake is authenticated by the access-token
 * cookie, so before every (re)connect we hit /me, which silently refreshes an expired token.
 *
 * topics: destinations to subscribe to; onMessage(destination, body) receives every message.
 * Returns { connected, publish(destination, body) }. publish is a no-op while disconnected.
 */
export function useStomp({ enabled, topics, onMessage }) {
  const [connected, setConnected] = useState(false);
  const clientRef = useRef(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  });

  // A stable key so a new array with the same topics doesn't reconnect.
  const topicKey = (topics ?? []).filter(Boolean).join("|");

  useEffect(() => {
    if (!enabled) return undefined;
    const subscribeTo = topicKey ? topicKey.split("|") : [];

    const client = new Client({
      brokerURL: WS_URL,
      reconnectDelay: 4_000,
      heartbeatIncoming: 20_000,
      heartbeatOutgoing: 20_000,
      beforeConnect: async () => {
        await authApi.me().catch(() => null);
      },
      onConnect: () => {
        setConnected(true);
        for (const destination of subscribeTo) {
          client.subscribe(destination, (frame) => {
            let body = null;
            try {
              body = JSON.parse(frame.body);
            } catch {
              body = frame.body;
            }
            onMessageRef.current?.(destination, body);
          });
        }
      },
      onWebSocketClose: () => setConnected(false),
      onStompError: () => setConnected(false),
    });

    clientRef.current = client;
    client.activate();

    return () => {
      clientRef.current = null;
      setConnected(false);
      client.deactivate();
    };
  }, [enabled, topicKey]);

  const publish = (destination, body) => {
    const client = clientRef.current;
    if (!client?.connected) return false;
    client.publish({ destination, body: JSON.stringify(body) });
    return true;
  };

  return { connected, publish };
}
