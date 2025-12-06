import { io, Socket } from "socket.io-client";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

let socket: Socket | null = null;

export async function connectSocket(userId: string): Promise<Socket> {
  if (socket?.connected) {
    socket.disconnect();
  }

  socket = io(API_URL, {
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  });

  socket.on("connect", () => {
    if (userId && socket) {
      socket.emit("subscribe", { userId });
    }
  });

  socket.on("reconnect", () => {
    if (userId) {
      socket?.emit("subscribe", { userId });
    }
  });

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function onNotification(callback: (data: unknown) => void): void {
  if (!socket) {
    console.warn(
      "[Socket] Socket not connected, cannot listen to notifications"
    );
    return;
  }

  socket.on("notification", callback);
}

export function offNotification(callback?: (data: unknown) => void): void {
  if (!socket) {
    return;
  }

  if (callback) {
    socket.off("notification", callback);
  } else {
    socket.off("notification");
  }
}
