import { createServer } from "node:http";
import { Server } from "socket.io";

import app from "./app.js";
import { setupWebSocket } from "./ws.js";

import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "./shared/types.js";


const PORT = Number(process.env.PORT ?? 3000);

// Create HTTP server
const server = createServer(app);

// Create Socket.IO server
const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents
>(server);

// Setup WebSocket events
setupWebSocket(io);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});