import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { clearDB } from "./helpers.js";

const app = createApp();

async function registerAndLogin(email: string) {
  const registerRes = await request(app)
    .post("/api/auth/register")
    .send({ email, password: "Password123!" });

  const user = registerRes.body.user ?? registerRes.body;

  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "Password123!" });

  const rawCookies = loginRes.headers["set-cookie"];
  const cookies = Array.isArray(rawCookies) ? rawCookies : rawCookies ? [rawCookies] : [];
  const authCookie = cookies.find((c) => c.startsWith("flashcards_token="))!;

  return { user, cookie: authCookie };
}

describe("Collections Endpoints (/api/collections)", () => {
  beforeEach(async () => {
    await clearDB();
  });

  it("user sees only their own collections (GET /api/collections)", async () => {
    const userA = await registerAndLogin("usera@example.com");
    const userB = await registerAndLogin("userb@example.com");

    await request(app)
      .post("/api/collections")
      .set("Cookie", userA.cookie)
      .send({ title: "User A Deck" });

    await request(app)
      .post("/api/collections")
      .set("Cookie", userB.cookie)
      .send({ title: "User B Deck" });

    const resA = await request(app)
      .get("/api/collections")
      .set("Cookie", userA.cookie);

    expect(resA.status).toBe(200);
    const listA = resA.body.collections ?? resA.body;

    expect(listA).toHaveLength(1);
    expect(listA[0]).toMatchObject({
      title: "User A Deck",
      userId: userA.user.id,
      cardCount: 0,
    });

    const resB = await request(app)
      .get("/api/collections")
      .set("Cookie", userB.cookie);

    expect(resB.status).toBe(200);
    const listB = resB.body.collections ?? resB.body;
    expect(listB).toHaveLength(1);
    expect(listB[0]).toMatchObject({
      title: "User B Deck",
      userId: userB.user.id,
      cardCount: 0,
    });
  });

  it("blocks unauthenticated user from creating a collection (POST /api/collections)", async () => {
    const res = await request(app)
      .post("/api/collections")
      .send({ title: "Unauthorized Deck" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Authentication required" });
  });

  it("allows authenticated user to create a collection (POST /api/collections)", async () => {
    const { user, cookie } = await registerAndLogin("creator@example.com");

    const res = await request(app)
      .post("/api/collections")
      .set("Cookie", cookie)
      .send({ title: "JavaScript Basics" });

    expect(res.status).toBe(201);
    const created = res.body.collection ?? res.body;

    expect(created).toMatchObject({
      id: expect.any(Number),
      userId: user.id,
      title: "JavaScript Basics",
      cardCount: 0,
    });
  });

  it("blocks cross-user deletion (DELETE /api/collections/:collectionId)", async () => {
    const owner = await registerAndLogin("owner@example.com");
    const intruder = await registerAndLogin("intruder@example.com");

    const createRes = await request(app)
      .post("/api/collections")
      .set("Cookie", owner.cookie)
      .send({ title: "Private Deck" });

    const created = createRes.body.collection ?? createRes.body;

    const deleteRes = await request(app)
      .delete(`/api/collections/${created.id}`)
      .set("Cookie", intruder.cookie);

    expect(deleteRes.status).toBe(404);
    expect(deleteRes.body).toEqual({ error: "Collection not found" });

    const checkRes = await request(app)
      .get(`/api/collections/${created.id}`)
      .set("Cookie", owner.cookie);

    expect(checkRes.status).toBe(200);
  });

  it("allows owner to delete their own collection (DELETE /api/collections/:collectionId)", async () => {
    const owner = await registerAndLogin("owner@example.com");

    const createRes = await request(app)
      .post("/api/collections")
      .set("Cookie", owner.cookie)
      .send({ title: "Temporary Deck" });

    const created = createRes.body.collection ?? createRes.body;

    const deleteRes = await request(app)
      .delete(`/api/collections/${created.id}`)
      .set("Cookie", owner.cookie);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body).toEqual({ ok: true });

    const getOneRes = await request(app)
      .get(`/api/collections/${created.id}`)
      .set("Cookie", owner.cookie);

    expect(getOneRes.status).toBe(404);

    const getAllRes = await request(app)
      .get("/api/collections")
      .set("Cookie", owner.cookie);

    const list = getAllRes.body.collections ?? getAllRes.body;
    expect(list).toHaveLength(0);
  });
});