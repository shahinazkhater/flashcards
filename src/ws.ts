import type { Server } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents
} from "./shared/types.js";

export function setupWebSocket(
  io: Server<ClientToServerEvents, ServerToClientEvents>
) {
  const emitPresence = () => {
    io.emit("study:presence", {
      count: io.sockets.sockets.size
    });
  };

  io.on("connection", (socket) => {
    emitPresence();

    socket.on("disconnect", () => {
      emitPresence();
    });

    socket.on("study:finish", (payload) => {
      const accuracy = Math.min(
        100,
        Math.max(0, Math.round(payload.accuracy))
      );

      const collectionTitle =
        payload.collectionTitle.trim().slice(0, 80) || "a deck";

      socket.broadcast.emit("study:activity", {
        text: `someone finished studying ${collectionTitle} with ${accuracy}% accuracy.`
      });
    });
  });
}