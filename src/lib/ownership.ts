import { eq, and } from "drizzle-orm";
import { db } from "../db/index.js";
import { collections, flashcards } from "../db/schema.js";
import { NotFoundError } from "./errors.js";

export async function requireOwnedCollection(
  collectionId: number,
  userId: number
) {
  const [collection] = await db
    .select()
    .from(collections)
    .where(
      and(
        eq(collections.id, collectionId),
        eq(collections.userId, userId)
      )
    );

  if (!collection) {
    throw new NotFoundError("Collection not found");
  }

  return collection;
}

export async function requireOwnedFlashcard(
  flashcardId: number,
  collectionId: number,
  userId: number
) {
  const [flashcard] = await db
    .select()
    .from(flashcards)
    .where(
      and(
        eq(flashcards.id, flashcardId),
        eq(flashcards.collectionId, collectionId)
      )
    );

  if (!flashcard) {
    throw new NotFoundError("Flashcard not found");
  }

  await requireOwnedCollection(collectionId, userId);

  return flashcard;
}