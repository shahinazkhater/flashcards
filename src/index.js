import { createServer } from "node:http";
import app from "./app.js";
import { initializeWebSocket } from "./ws.js";
const PORT = Number(process.env.PORT ?? 3000);
const httpServer = createServer(app);
initializeWebSocket(httpServer);
httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map