import request from "supertest";
import { randomUUID } from "node:crypto";
import { expect } from "vitest";

import app from "../src/app.js";

export const testPassword = "TestPassword123!";

export type TestAgent = ReturnType<typeof request.agent>;

export type TestUser = {
  id: number;
  email: string;
  agent: TestAgent;
};

export async function createAuthenticatedUser(): Promise<TestUser> {
  const email = `test-${randomUUID()}@example.com`;

  await request(app)
    .post("/api/auth/register")
    .send({
      email,
      password: testPassword,
    })
    .expect(201);

  const agent = request.agent(app);

  const loginResponse = await agent
    .post("/api/auth/login")
    .send({
      email,
      password: testPassword,
    })
    .expect(200);

  expect(loginResponse.body.user.id).toEqual(expect.any(Number));

  return {
    id: loginResponse.body.user.id,
    email,
    agent,
  };
}

export async function createCollection(
  user: TestUser,
  title: string
) {
  const response = await user.agent
    .post("/api/collections")
    .send({
      title,
    })
    .expect(201);

  return response.body.collection;
}