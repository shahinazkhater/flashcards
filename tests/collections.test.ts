import { describe, it, expect } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";

import app from "../src/app.js";

const password = "TestPassword123!";

type TestUser = {
  id: number;
  email: string;
  agent: ReturnType<typeof request.agent>;
};

async function createAuthenticatedUser(): Promise<TestUser> {
  const email = `user-${randomUUID()}@example.com`;

  await request(app)
    .post("/api/auth/register")
    .send({
      email,
      password,
    })
    .expect(201);

  const agent = request.agent(app);

  const loginResponse = await agent
    .post("/api/auth/login")
    .send({
      email,
      password,
    })
    .expect(200);

  return {
    id: loginResponse.body.user.id,
    email,
    agent,
  };
}

async function createCollection(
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

describe("Collections Integration Tests", () => {
  it("users see only their own collections", async () => {
    const userA = await createAuthenticatedUser();
    const userB = await createAuthenticatedUser();

    const collectionA = await createCollection(
      userA,
      "User A Collection"
    );

    const collectionB = await createCollection(
      userB,
      "User B Collection"
    );

    const responseA = await userA.agent
      .get("/api/collections")
      .expect(200);

    expect(responseA.body.collections).toHaveLength(1);

    expect(responseA.body.collections[0]).toMatchObject({
      id: collectionA.id,
      userId: userA.id,
      title: "User A Collection",
      cardCount: 0,
    });

    expect(
      responseA.body.collections.some(
        (collection: { id: number }) =>
          collection.id === collectionB.id
      )
    ).toBe(false);

    const responseB = await userB.agent
      .get("/api/collections")
      .expect(200);

    expect(responseB.body.collections).toHaveLength(1);

    expect(responseB.body.collections[0]).toMatchObject({
      id: collectionB.id,
      userId: userB.id,
      title: "User B Collection",
      cardCount: 0,
    });
  });

  it("rejects creating collection without authentication", async () => {
    const response = await request(app)
      .post("/api/collections")
      .send({
        title: "Unauthenticated Collection",
      });

    expect(response.status).toBe(401);

    expect(response.body).toEqual({
      error: "Authentication required",
    });
  });

  it("allows authenticated user to create a collection", async () => {
    const user = await createAuthenticatedUser();

    const title = `My Collection ${randomUUID()}`;

    const response = await user.agent
      .post("/api/collections")
      .send({
        title,
      })
      .expect(201);

    expect(response.body.collection).toMatchObject({
      id: expect.any(Number),
      userId: user.id,
      title,
      cardCount: 0,
    });
  });

  it("blocks another user from deleting collection", async () => {
    const owner = await createAuthenticatedUser();
    const anotherUser = await createAuthenticatedUser();

    const collection = await createCollection(
      owner,
      "Owner Collection"
    );

    const deleteResponse = await anotherUser.agent
      .delete(`/api/collections/${collection.id}`)
      .expect(404);

    expect(deleteResponse.body).toEqual({
      error: "Collection not found",
    });

    await owner.agent
      .get(`/api/collections/${collection.id}`)
      .expect(200);
  });

  it("allows owner to delete collection", async () => {
    const owner = await createAuthenticatedUser();

    const collection = await createCollection(
      owner,
      "Collection To Delete"
    );

    const deleteResponse = await owner.agent
      .delete(`/api/collections/${collection.id}`)
      .expect(200);

    expect(deleteResponse.body).toEqual({
      ok: true,
    });

    await owner.agent
      .get(`/api/collections/${collection.id}`)
      .expect(404);

    const listResponse = await owner.agent
      .get("/api/collections")
      .expect(200);

    expect(
      listResponse.body.collections.some(
        (item: { id: number }) =>
          item.id === collection.id
      )
    ).toBe(false);
  });
});