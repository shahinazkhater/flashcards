import type {
  users,
  collections,
  flashcards,
} from "../db/schema.js";

type User = typeof users.$inferSelect;
type Collection = typeof collections.$inferSelect;
type Flashcard = typeof flashcards.$inferSelect;

export function mapUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export function mapCollection(
  collection: Collection,
  cardCount: number
) {
  return {
    id: collection.id,
    userId: collection.userId,
    title: collection.title,
    cardCount,
    createdAt: collection.createdAt,
  };
}

export function mapFlashcard(card: Flashcard) {
  return {
    id: card.id,
    collectionId: card.collectionId,
    frontText: card.frontText,
    frontImageUrl: card.frontImagePath
      ? `/uploads/${card.frontImagePath}`
      : null,
    backText: card.backText,
    backImageUrl: card.backImagePath
      ? `/uploads/${card.backImagePath}`
      : null,
    createdAt: card.createdAt,
    updatedAt: card.updatedAt,
  };
}