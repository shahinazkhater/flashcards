import jwt from "jsonwebtoken";
import { env } from "../lib/env.js";
export const checkAuth = (req, res, next) => {
    const token = req.cookies.flashcards_token;
    if (!token) {
        return res.status(401).json({
            error: "Authentication required",
        });
    }
    try {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        if (typeof decoded !== "object" ||
            decoded === null ||
            typeof decoded.userId !== "number") {
            return res.status(401).json({
                error: "Authentication required",
            });
        }
        req.userId = decoded.userId;
        next();
    }
    catch {
        return res.status(401).json({
            error: "Authentication required",
        });
    }
};
//# sourceMappingURL=checkAuth.js.map