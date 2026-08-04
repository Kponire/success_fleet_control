// lib/ros-websocket.ts
"use client";

type MessageHandler = (data: any) => void;

class ROSWebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private handlers: Map<string, Set<MessageHandler>> = new Map();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private isConnected: boolean = false;

  constructor(url: string = "ws://localhost:8765") {
    this.url = url;
  }

  connect() {
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log("Connected to ROS2 WebSocket bridge");
        this.isConnected = true;
        if (this.reconnectTimer) {
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = null;
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          const type = message.type;

          if (this.handlers.has(type)) {
            this.handlers.get(type)?.forEach((handler) => {
              handler(message.data);
            });
          }

          // Also notify 'all' handlers
          if (this.handlers.has("all")) {
            this.handlers.get("all")?.forEach((handler) => {
              handler(message);
            });
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };

      this.ws.onclose = () => {
        console.log("WebSocket connection closed");
        this.isConnected = false;
        this.reconnect();
      };

      this.ws.onerror = (error) => {
        console.error("WebSocket error:", error);
      };
    } catch (error) {
      console.error("Failed to connect to WebSocket:", error);
      this.reconnect();
    }
  }

  private reconnect() {
    if (!this.reconnectTimer) {
      this.reconnectTimer = setTimeout(() => {
        console.log("Attempting to reconnect...");
        this.connect();
      }, 5000);
    }
  }

  subscribe(type: string, handler: MessageHandler) {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set());
    }
    this.handlers.get(type)?.add(handler);
  }

  unsubscribe(type: string, handler: MessageHandler) {
    this.handlers.get(type)?.delete(handler);
  }

  sendCommand(command: any) {
    if (this.ws && this.isConnected) {
      this.ws.send(JSON.stringify(command));
    } else {
      console.warn("WebSocket not connected, cannot send command");
    }
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    if (this.ws) {
      this.ws.close();
    }
    this.isConnected = false;
  }
}

export default ROSWebSocketClient;
