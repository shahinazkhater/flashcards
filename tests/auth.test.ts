import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { clearDB } from "./helpers.js";

const app = createApp();

describe("Auth Login (POST /api/auth/login)", () => {
  beforeEach(async () => {
    await clearDB();
  });

  it("logs in successfully with valid credentials and sets auth cookie", async () => {
    const registerRes = await request(app)
      .post("/api/auth/register")
      .send({
        email: "user@example.com",
        password: "Password123!",
      });

    expect(registerRes.status).toBe(201);
    const registeredUser = registerRes.body.user ?? registerRes.body;

    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "user@example.com",
        password: "Password123!",
      });

    expect(loginRes.status).toBe(200);
    const loggedInUser = loginRes.body.user ?? loginRes.body;

    expect(loggedInUser.id).toBe(registeredUser.id);
    expect(loggedInUser.email).toBe("user@example.com");
    expect(loggedInUser.passwordHash).toBeUndefined();

    const rawCookies = loginRes.headers["set-cookie"];
    const cookies = Array.isArray(rawCookies)
      ? rawCookies
      : rawCookies
      ? [rawCookies]
      : [];

    expect(
      cookies.some((cookie) => cookie.startsWith("flashcards_token="))
    ).toBe(true);
  });

  it("returns 401 with wrong password and no Set-Cookie header", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        email: "user@example.com",
        password: "Password123!",
      });

    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "user@example.com",
        password: "WrongPassword!",
      });

    expect(loginRes.status).toBe(401);
    expect(loginRes.body).toEqual({ error: "Invalid email or password" });
    expect(loginRes.headers["set-cookie"]).toBeUndefined();
  });

  it("returns 401 with non-existent email", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "nobody@example.com",
        password: "Password123!",
      });

    expect(loginRes.status).toBe(401);
    expect(loginRes.body).toEqual({ error: "Invalid email or password" });
  });

  it("returns 422 with invalid payload", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "not-an-email",
        password: "",
      });

    expect(loginRes.status).toBe(422);
    expect(loginRes.body).toMatchObject({ error: "Invalid request body" });
  });
});