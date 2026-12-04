import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "./shared/types.js";
export declare function initializeWebSocket(httpServer: HttpServer): Server<ClientToServerEvents, ServerToClientEvents, import("socket.io").DefaultEventsMap, any>;
//# sourceMappingURL=ws.d.ts.map