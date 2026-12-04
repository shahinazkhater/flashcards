import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { registerSchema, loginSchema } from "../validation-schemas/auth.js";
import { env } from "../lib/env.js";
import { checkAuth } from "../middlewares/checkAuth.js";
const router = express.Router();
const COOKIE_NAME = "flashcards_token";
const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
};
router.post("/register", async (req, res, next) => {
    try {
        const validation = registerSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(422).json({
                error: "Invalid request body",
                details: validation.error,
            });
        }
        const { email, password } = validation.data;
        const [existingUser] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);
        if (existingUser) {
            return res.status(409).json({
                error: "Email is already registered",
            });
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const [newUser] = await db
            .insert(users)
            .values({
            email,
            passwordHash,
        })
            .returning({
            id: users.id,
            email: users.email,
            createdAt: users.createdAt,
        });
        if (!newUser) {
            throw new Error("Failed to create user");
        }
        const token = jwt.sign({ userId: newUser.id }, env.JWT_SECRET, { expiresIn: "7d" });
        res.cookie(COOKIE_NAME, token, cookieOptions);
        return res.status(201).json({
            user: newUser,
        });
    }
    catch (error) {
        next(error);
    }
});
router.post("/login", async (req, res, next) => {
    try {
        const validation = loginSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(422).json({
                error: "Invalid request body",
                details: validation.error,
            });
        }
        const { email, password } = validation.data;
        const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);
        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password",
            });
        }
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({
                error: "Invalid email or password",
            });
        }
        const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, { expiresIn: "7d" });
        res.cookie(COOKIE_NAME, token, cookieOptions);
        return res.status(200).json({
            user: {
                id: user.id,
                email: user.email,
                createdAt: user.createdAt,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
router.post("/logout", (req, res) => {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
    });
    return res.status(200).json({
        ok: true,
    });
});
router.get("/me", checkAuth, async (req, res, next) => {
    try {
        const [user] = await db
            .select({
            id: users.id,
            email: users.email,
            createdAt: users.createdAt,
        })
            .from(users)
            .where(eq(users.id, req.userId));
        if (!user) {
            return res.status(401).json({
                error: "Authentication required",
            });
        }
        return res.status(200).json({
            user,
        });
    }
    catch (error) {
        next(error);
    }
});
export default router;
//# sourceMappingURL=auth.routes.js.map