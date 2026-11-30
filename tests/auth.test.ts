import { describe, it, expect } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";

import app from "../src/app.js";

const password = "TestPassword123!";

async function registerUser(email: string) {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      email,
      password,
    });

  expect(response.status).toBe(201);

  return response;
}

describe("Auth Login Integration Tests", () => {
  it("logs in with valid credentials", async () => {
    const email = `login-${randomUUID()}@example.com`;

    await registerUser(email);

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email,
        password,
      });

    expect(response.status).toBe(200);

    expect(response.body.user).toMatchObject({
      id: expect.any(Number),
      email,
    });

    expect(response.body.user).not.toHaveProperty("passwordHash");

    const cookies = response.headers["set-cookie"];

    expect(cookies).toBeDefined();
    expect(JSON.stringify(cookies)).toContain("flashcards_token=");
  });

  it("rejects wrong password", async () => {
    const email = `wrong-password-${randomUUID()}@example.com`;

    await registerUser(email);

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email,
        password: "WrongPassword123!",
      });

    expect(response.status).toBe(401);

    expect(response.body).toEqual({
      error: "Invalid email or password",
    });

    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects non-existent email", async () => {
    const email = `missing-${randomUUID()}@example.com`;

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email,
        password,
      });

    expect(response.status).toBe(401);

    expect(response.body).toEqual({
      error: "Invalid email or password",
    });
  });

  it("rejects invalid login payload", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "not-an-email",
        password: "",
      });

    expect(response.status).toBe(422);

    expect(response.body.error).toBe("Invalid request body");
    expect(response.body.details).toBeDefined();
  });
});