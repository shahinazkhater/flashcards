import { z } from "zod";
export const createFlashcardSchema = z.object({
    frontText: z.string().trim().min(1).max(2000),
    backText: z.string().trim().min(1).max(2000),
});
export const updateFlashcardSchema = z.object({
    frontText: z.string().trim().min(1).max(2000).optional(),
    backText: z.string().trim().min(1).max(2000).optional(),
});
//# sourceMappingURL=flashcards.js.map