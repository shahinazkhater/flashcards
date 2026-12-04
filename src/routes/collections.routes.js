import { Router } from "express";
import { and, count, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { collections, flashcards } from "../db/schema.js";
import { checkAuth } from "../middlewares/checkAuth.js";
import { createCollectionsSchema, updateCollectionSchema, } from "../validation-schemas/collections.js";
import { deleteUploadedFiles } from "../lib/upload.js";
export const collectionsRouter = Router();
collectionsRouter.use(checkAuth);
collectionsRouter.get("/", async (req, res) => {
    const userCollections = await db
        .select({
        id: collections.id,
        userId: collections.userId,
        title: collections.title,
        createdAt: collections.createdAt,
        cardCount: count(flashcards.id),
    })
        .from(collections)
        .leftJoin(flashcards, eq(collections.id, flashcards.collectionId))
        .where(eq(collections.userId, req.userId))
        .groupBy(collections.id, collections.userId, collections.title, collections.createdAt)
        .orderBy(desc(collections.createdAt));
    return res.json({
        collections: userCollections,
    });
});
collectionsRouter.get("/:collectionId", async (req, res) => {
    const collectionId = Number(req.params.collectionId);
    if (!Number.isInteger(collectionId) || collectionId <= 0) {
        return res.status(400).json({
            error: "Invalid collection ID",
        });
    }
    const [collection] = await db
        .select({
        id: collections.id,
        title: collections.title,
        createdAt: collections.createdAt,
        cardCount: count(flashcards.id),
    })
        .from(collections)
        .leftJoin(flashcards, eq(collections.id, flashcards.collectionId))
        .where(and(eq(collections.id, collectionId), eq(collections.userId, req.userId)))
        .groupBy(collections.id, collections.title, collections.createdAt);
    if (!collection) {
        return res.status(404).json({
            error: "Collection not found",
        });
    }
    return res.json({
        collection,
    });
});
collectionsRouter.post("/", async (req, res) => {
    const result = createCollectionsSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
            error: "Invalid collection data",
            details: z.treeifyError(result.error),
        });
    }
    const [newCollection] = await db
        .insert(collections)
        .values({
        title: result.data.title,
        userId: req.userId,
    })
        .returning();
    if (!newCollection) {
        throw new Error("Failed to create collection");
    }
    return res.status(201).json({
        collection: {
            ...newCollection,
            cardCount: 0,
        },
    });
});
collectionsRouter.patch("/:collectionId", async (req, res) => {
    const collectionId = Number(req.params.collectionId);
    if (!Number.isInteger(collectionId) || collectionId <= 0) {
        return res.status(400).json({
            error: "Invalid collection ID",
        });
    }
    const result = updateCollectionSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({
            error: "Invalid collection data",
            details: z.treeifyError(result.error),
        });
    }
    const [updatedCollection] = await db
        .update(collections)
        .set({
        title: result.data.title,
    })
        .where(and(eq(collections.id, collectionId), eq(collections.userId, req.userId)))
        .returning();
    if (!updatedCollection) {
        return res.status(404).json({
            error: "Collection not found",
        });
    }
    return res.json({
        collection: updatedCollection,
    });
});
collectionsRouter.delete("/:collectionId", async (req, res) => {
    const collectionId = Number(req.params.collectionId);
    if (!Number.isInteger(collectionId) || collectionId <= 0) {
        return res.status(422).json({
            error: "Invalid route parameters",
            details: {
                errors: [],
                properties: {
                    collectionId: {
                        errors: ["Invalid collection ID"],
                    },
                },
            },
        });
    }
    const [ownedCollection] = await db
        .select({
        id: collections.id,
    })
        .from(collections)
        .where(and(eq(collections.id, collectionId), eq(collections.userId, req.userId)));
    if (!ownedCollection) {
        return res.status(404).json({
            error: "Collection not found",
        });
    }
    const collectionCards = await db
        .select({
        frontImagePath: flashcards.frontImagePath,
        backImagePath: flashcards.backImagePath,
    })
        .from(flashcards)
        .where(eq(flashcards.collectionId, collectionId));
    const [deletedCollection] = await db
        .delete(collections)
        .where(and(eq(collections.id, collectionId), eq(collections.userId, req.userId)))
        .returning({
        id: collections.id,
    });
    if (!deletedCollection) {
        return res.status(404).json({
            error: "Collection not found",
        });
    }
    const imagePaths = collectionCards.flatMap((card) => [
        card.frontImagePath,
        card.backImagePath,
    ]);
    await deleteUploadedFiles(imagePaths);
    return res.status(200).json({
        ok: true,
    });
});
//# sourceMappingURL=collections.routes.js.map