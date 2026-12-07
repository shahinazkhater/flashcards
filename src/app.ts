import express from "express";
import path from "node:path";
import cookieParser from "cookie-parser";
import { RequestHandler } from "express";
import authRouter from "./routes/auth.routes.js";
import { collectionsRouter } from "./routes/collections.routes.js";
import { flashcardsRouter } from "./routes/flashcards.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();


app.use(express.json());


app.use(cookieParser());



const healthCheck: RequestHandler = (req, res) => {
  res.json({ ok: true, time: Date.now() });
};

app.get("/health", healthCheck);


app.use(express.static(path.resolve(process.cwd(), "public")));


const uploadDir = path.resolve(process.cwd(), "uploads");

app.use("/uploads", express.static(uploadDir));


app.use("/api/auth", authRouter);
app.use("/api/collections", collectionsRouter);
app.use("/api/collections", flashcardsRouter);


app.use(errorHandler);



export const createApp = () => app;
export default app;