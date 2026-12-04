export function mapUser(user) {
    return {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
    };
}
export function mapCollection(collection, cardCount) {
    return {
        id: collection.id,
        userId: collection.userId,
        title: collection.title,
        cardCount,
        createdAt: collection.createdAt,
    };
}
export function mapFlashcard(card) {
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
//# sourceMappingURL=mapper.js.map