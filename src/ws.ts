
import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";

import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "./shared/types.js";

export function initializeWebSocket(httpServer: HttpServer) {
  const io = new Server<
    ClientToServerEvents,
    ServerToClientEvents
  >(httpServer);

  io.on("connection", (socket) => {
    io.emit("study:presence", {
      count: io.sockets.sockets.size,
    });

    socket.on("study:finish", (payload) => {
      if (!payload || typeof payload !== "object") {
        return;
      }

      const { accuracy, collectionTitle } = payload;

      if (
        typeof accuracy !== "number" ||
        !Number.isFinite(accuracy)
      ) {
        return;
      }

      if (typeof collectionTitle !== "string") {
        return;
      }

      const safeAccuracy = Math.round(
        Math.min(100, Math.max(0, accuracy))
      );

      const safeCollectionTitle =
        collectionTitle.trim().slice(0, 80).trim() || "a deck";

      const text = `A student finished ${safeCollectionTitle} (${safeAccuracy}% accuracy)`;

      socket.broadcast.emit("study:activity", {
        text,
      });
    });

    socket.on("disconnect", () => {
      socket.broadcast.emit("study:activity", {
        text: "A student left the study room",
      });

      io.emit("study:presence", {
        count: io.sockets.sockets.size,
      });
    });
  });

  return io;
}
