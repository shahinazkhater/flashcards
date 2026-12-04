import { Router } from "express";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { flashcards } from "../db/schema.js";
import { checkAuth } from "../middlewares/checkAuth.js";
import { requireOwnedCollection, requireOwnedFlashcard, } from "../lib/ownership.js";
import { upload, deleteUploadedFiles, } from "../lib/upload.js";
import { mapFlashcard } from "../lib/mapper.js";
export const flashcardsRouter = Router();
flashcardsRouter.use(checkAuth);
const cardTextSchema = z.string().trim().min(1).max(2000);
const createCardSchema = z.object({
    frontText: cardTextSchema,
    backText: cardTextSchema,
});
const updateCardSchema = z.object({
    frontText: cardTextSchema.optional(),
    backText: cardTextSchema.optional(),
    removeFrontImage: z.boolean().optional(),
    removeBackImage: z.boolean().optional(),
});
function getUploadedFiles(req) {
    const files = req.files;
    return {
        frontImage: files?.frontImage?.[0],
        backImage: files?.backImage?.[0],
    };
}
function parseBoolean(value) {
    if (value === true || value === "true")
        return true;
    if (value === false || value === "false")
        return false;
    return undefined;
}
flashcardsRouter.get("/:collectionId/cards", async (req, res, next) => {
    try {
        const collectionId = Number(req.params.collectionId);
        if (!Number.isInteger(collectionId) || collectionId <= 0) {
            return res.status(422).json({
                error: "Invalid collection ID",
            });
        }
        await requireOwnedCollection(collectionId, req.userId);
        const cards = await db
            .select()
            .from(flashcards)
            .where(eq(flashcards.collectionId, collectionId))
            .orderBy(asc(flashcards.id));
        return res.json({
            cards: cards.map(mapFlashcard),
        });
    }
    catch (error) {
        next(error);
    }
});
flashcardsRouter.post("/:collectionId/cards", upload.fields([
    { name: "frontImage", maxCount: 1 },
    { name: "backImage", maxCount: 1 },
]), async (req, res, next) => {
    const { frontImage, backImage } = getUploadedFiles(req);
    let cardCreated = false;
    try {
        const collectionId = Number(req.params.collectionId);
        if (!Number.isInteger(collectionId) || collectionId <= 0) {
            return res.status(422).json({
                error: "Invalid collection ID",
            });
        }
        const result = createCardSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(422).json({
                error: "Invalid request body",
                details: z.treeifyError(result.error),
            });
        }
        await requireOwnedCollection(collectionId, req.userId);
        const [card] = await db
            .insert(flashcards)
            .values({
            collectionId,
            frontText: result.data.frontText,
            backText: result.data.backText,
            frontImagePath: frontImage?.filename ?? null,
            backImagePath: backImage?.filename ?? null,
        })
            .returning();
        if (!card) {
            throw new Error("Failed to create flashcard");
        }
        cardCreated = true;
        return res.status(201).json({
            card: mapFlashcard(card),
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        if (!cardCreated) {
            await deleteUploadedFiles([
                frontImage?.filename,
                backImage?.filename,
            ]);
        }
    }
});
flashcardsRouter.patch("/:collectionId/cards/:cardId", upload.fields([
    { name: "frontImage", maxCount: 1 },
    { name: "backImage", maxCount: 1 },
]), async (req, res, next) => {
    const { frontImage, backImage } = getUploadedFiles(req);
    let updateSucceeded = false;
    try {
        const collectionId = Number(req.params.collectionId);
        const cardId = Number(req.params.cardId);
        if (!Number.isInteger(collectionId) ||
            collectionId <= 0 ||
            !Number.isInteger(cardId) ||
            cardId <= 0) {
            return res.status(422).json({
                error: "Invalid route parameters",
            });
        }
        const body = {
            ...req.body,
            removeFrontImage: parseBoolean(req.body.removeFrontImage),
            removeBackImage: parseBoolean(req.body.removeBackImage),
        };
        const result = updateCardSchema.safeParse(body);
        if (!result.success) {
            return res.status(422).json({
                error: "Invalid request body",
                details: z.treeifyError(result.error),
            });
        }
        const hasTextUpdate = result.data.frontText !== undefined ||
            result.data.backText !== undefined;
        const hasImageUpdate = result.data.removeFrontImage === true ||
            result.data.removeBackImage === true ||
            frontImage !== undefined ||
            backImage !== undefined;
        if (!hasTextUpdate && !hasImageUpdate) {
            return res.status(422).json({
                error: "At least one field or image must be provided",
            });
        }
        const flashcard = await requireOwnedFlashcard(cardId, collectionId, req.userId);
        const data = {
            updatedAt: new Date(),
        };
        if (result.data.frontText !== undefined) {
            data.frontText = result.data.frontText;
        }
        if (result.data.backText !== undefined) {
            data.backText = result.data.backText;
        }
        if (result.data.removeFrontImage) {
            data.frontImagePath = null;
        }
        if (result.data.removeBackImage) {
            data.backImagePath = null;
        }
        if (frontImage) {
            data.frontImagePath = frontImage.filename;
        }
        if (backImage) {
            data.backImagePath = backImage.filename;
        }
        const [updatedCard] = await db
            .update(flashcards)
            .set(data)
            .where(eq(flashcards.id, cardId))
            .returning();
        if (!updatedCard) {
            throw new Error("Failed to update flashcard");
        }
        updateSucceeded = true;
        await deleteUploadedFiles([
            data.frontImagePath !== undefined
                ? flashcard.frontImagePath
                : null,
            data.backImagePath !== undefined
                ? flashcard.backImagePath
                : null,
        ]);
        return res.json({
            card: mapFlashcard(updatedCard),
        });
    }
    catch (error) {
        next(error);
    }
    finally {
        if (!updateSucceeded) {
            await deleteUploadedFiles([
                frontImage?.filename,
                backImage?.filename,
            ]);
        }
    }
});
flashcardsRouter.delete("/:collectionId/cards/:cardId", async (req, res, next) => {
    try {
        const collectionId = Number(req.params.collectionId);
        const cardId = Number(req.params.cardId);
        if (!Number.isInteger(collectionId) ||
            collectionId <= 0 ||
            !Number.isInteger(cardId) ||
            cardId <= 0) {
            return res.status(422).json({
                error: "Invalid route parameters",
            });
        }
        const flashcard = await requireOwnedFlashcard(cardId, collectionId, req.userId);
        await db
            .delete(flashcards)
            .where(eq(flashcards.id, cardId));
        await deleteUploadedFiles([
            flashcard.frontImagePath,
            flashcard.backImagePath,
        ]);
        return res.status(200).json({
            ok: true,
        });
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=flashcards.routes.js.map