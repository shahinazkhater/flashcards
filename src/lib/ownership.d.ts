export declare function requireOwnedCollection(collectionId: number, userId: number): Promise<{
    id: number;
    userId: number;
    title: string;
    createdAt: Date;
}>;
export declare function requireOwnedFlashcard(flashcardId: number, collectionId: number, userId: number): Promise<{
    id: number;
    collectionId: number;
    frontText: string;
    frontImagePath: string | null;
    backText: string;
    backImagePath: string | null;
    createdAt: Date;
    updatedAt: Date;
}>;
//# sourceMappingURL=ownership.d.ts.map