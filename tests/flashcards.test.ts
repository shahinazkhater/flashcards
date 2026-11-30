
import { describe, it, expect } from "vitest";

import app from "../src/app.js";
import {
  createAuthenticatedUser,
  createCollection,
} from "./helpers.js";

describe("Flashcards Integration Tests", () => {
  it("allows authenticated user to create a flashcard", async () => {
    const user = await createAuthenticatedUser();
    const collection = await createCollection(user, "Test Collection");

    const response = await user.agent
      .post(`/api/collections/${collection.id}/cards`)
      .send({
        frontText: "What is JavaScript?",
        backText: "A programming language.",
      })
      .expect(201);

    expect(response.body.card).toMatchObject({
      id: expect.any(Number),
      collectionId: collection.id,
      frontText: "What is JavaScript?",
      backText: "A programming language.",
    });
  });

  it("returns flashcards from user's collection", async () => {
    const user = await createAuthenticatedUser();
    const collection = await createCollection(user, "Test Collection");

    await user.agent
      .post(`/api/collections/${collection.id}/cards`)
      .send({
        frontText: "Question",
        backText: "Answer",
      })
      .expect(201);

    const response = await user.agent
      .get(`/api/collections/${collection.id}/cards`)
      .expect(200);

    expect(response.body.cards).toHaveLength(1);

    expect(response.body.cards[0]).toMatchObject({
      collectionId: collection.id,
      frontText: "Question",
      backText: "Answer",
    });
  });

  it("allows owner to update a flashcard", async () => {
    const user = await createAuthenticatedUser();
    const collection = await createCollection(user, "Test Collection");

    const createResponse = await user.agent
      .post(`/api/collections/${collection.id}/cards`)
      .send({
        frontText: "Old question",
        backText: "Old answer",
      })
      .expect(201);

    const cardId = createResponse.body.card.id;

    const updateResponse = await user.agent
      .patch(`/api/collections/${collection.id}/cards/${cardId}`)
      .send({
        frontText: "Updated question",
        backText: "Updated answer",
      })
      .expect(200);

    expect(updateResponse.body.card).toMatchObject({
      id: cardId,
      frontText: "Updated question",
      backText: "Updated answer",
    });
  });

  it("blocks another user from updating a flashcard", async () => {
    const owner = await createAuthenticatedUser();
    const anotherUser = await createAuthenticatedUser();

    const collection = await createCollection(owner, "Owner Collection");

    const createResponse = await owner.agent
      .post(`/api/collections/${collection.id}/cards`)
      .send({
        frontText: "Owner question",
        backText: "Owner answer",
      })
      .expect(201);

    const cardId = createResponse.body.card.id;

    const response = await anotherUser.agent
      .patch(`/api/collections/${collection.id}/cards/${cardId}`)
      .send({
        frontText: "Hacked question",
      })
      .expect(404);

   expect(response.body).toEqual({
  error: "Collection not found",
});
  });

  it("allows owner to delete a flashcard", async () => {
    const user = await createAuthenticatedUser();
    const collection = await createCollection(user, "Test Collection");

    const createResponse = await user.agent
      .post(`/api/collections/${collection.id}/cards`)
      .send({
        frontText: "Question to delete",
        backText: "Answer to delete",
      })
      .expect(201);

    const cardId = createResponse.body.card.id;

    const deleteResponse = await user.agent
      .delete(`/api/collections/${collection.id}/cards/${cardId}`)
      .expect(200);

    expect(deleteResponse.body).toEqual({
      ok: true,
    });

    const listResponse = await user.agent
      .get(`/api/collections/${collection.id}/cards`)
      .expect(200);

    expect(
      listResponse.body.cards.some(
        (card: { id: number }) => card.id === cardId
      )
    ).toBe(false);
  });

  it("rejects creating a flashcard without authentication", async () => {
    const response = await import("supertest").then(({ default: request }) =>
      request(app)
        .post("/api/collections/1/cards")
        .send({
          frontText: "Question",
          backText: "Answer",
        })
    );

    expect(response.status).toBe(401);

    expect(response.body).toEqual({
      error: "Authentication required",
    });
  });
});
