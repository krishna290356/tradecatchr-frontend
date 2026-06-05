"use client";

import { useEffect, useRef, useState } from "react";
import { Zap } from "lucide-react";
import { buildPriceWebSocketUrl } from "@/lib/api/tradecatchrApi";

export default function LivePrice({
  symbol,
  onPriceUpdate
}) {
  const [price, setPrice] = useState(null);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const connectTimerRef = useRef(null);
  const ignoreCloseRef = useRef(false);
  const shouldReconnectRef = useRef(false);
  const onPriceUpdateRef = useRef(onPriceUpdate);

  useEffect(() => {
    onPriceUpdateRef.current = onPriceUpdate;
  }, [onPriceUpdate]);

  useEffect(() => {
    if (!symbol) return;

    let isDisposed = false;
    shouldReconnectRef.current = true;

    const clearReconnectTimer = () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };
    const clearConnectTimer = () => {
      if (connectTimerRef.current) {
        clearTimeout(connectTimerRef.current);
        connectTimerRef.current = null;
      }
    };

    const connect = () => {
      if (isDisposed || !shouldReconnectRef.current) return;

      const current = socketRef.current;
      if (
        current &&
        (current.readyState === WebSocket.OPEN ||
          current.readyState === WebSocket.CONNECTING)
      ) {
        return;
      }

      const socket = new WebSocket(buildPriceWebSocketUrl(symbol));
      socketRef.current = socket;
      ignoreCloseRef.current = false;

      socket.onopen = () => {
        if (isDisposed || socketRef.current !== socket) return;
        setConnected(true);
      };

      socket.onmessage = (event) => {
        if (isDisposed || socketRef.current !== socket) return;

        try {
          const data = JSON.parse(event.data);

          if (typeof data.price === "number") {
            setPrice(data.price);
            if (onPriceUpdateRef.current) {
              onPriceUpdateRef.current(data.price);
            }
          }
        } catch {
          // Ignore malformed/non-JSON payloads.
        }
      };

      socket.onclose = () => {
        if (socketRef.current === socket) {
          socketRef.current = null;
        }

        if (isDisposed) return;

        setConnected(false);

        if (ignoreCloseRef.current || !shouldReconnectRef.current) {
          ignoreCloseRef.current = false;
          return;
        }

        clearReconnectTimer();
        reconnectTimerRef.current = setTimeout(() => {
          connect();
        }, 1200);
      };

      socket.onerror = () => {
        // Let onclose drive reconnect behavior.
      };
    };

    clearReconnectTimer();
    clearConnectTimer();

    if (socketRef.current) {
      ignoreCloseRef.current = true;
      socketRef.current.close(1000, "symbol change");
      socketRef.current = null;
    }

    // Small defer avoids noisy strict-mode test mount connect/close churn in dev.
    connectTimerRef.current = setTimeout(() => {
      connect();
    }, 60);

    return () => {
      isDisposed = true;
      shouldReconnectRef.current = false;
      clearReconnectTimer();
      clearConnectTimer();
      setConnected(false);

      if (socketRef.current) {
        ignoreCloseRef.current = true;
        socketRef.current.close(1000, "cleanup");
        socketRef.current = null;
      }
    };
  }, [symbol]);

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-xl">
      <div className="flex items-center gap-2 mb-2">
        <Zap className={connected ? "text-green-400" : "text-red-400"} />
        <h2 className="text-xl font-bold">Live Price Feed</h2>
      </div>

      <p className="text-gray-400 text-sm">{symbol}</p>

      <h3 className="text-4xl font-black mt-2">
        {price ?? "Loading..."}
      </h3>

      <p className="text-sm mt-2">
        {connected ? "WebSocket Connected" : "Disconnected"}
      </p>
    </div>
  );
}