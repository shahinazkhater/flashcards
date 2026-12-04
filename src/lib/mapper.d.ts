import type { users, collections, flashcards } from "../db/schema.js";
type User = typeof users.$inferSelect;
type Collection = typeof collections.$inferSelect;
type Flashcard = typeof flashcards.$inferSelect;
export declare function mapUser(user: User): {
    id: number;
    email: string;
    createdAt: Date;
};
export declare function mapCollection(collection: Collection, cardCount: number): {
    id: number;
    userId: number;
    title: string;
    cardCount: number;
    createdAt: Date;
};
export declare function mapFlashcard(card: Flashcard): {
    id: number;
    collectionId: number;
    frontText: string;
    frontImageUrl: string | null;
    backText: string;
    backImageUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
};
export {};
//# sourceMappingURL=mapper.d.ts.map