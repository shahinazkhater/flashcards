import { z } from "zod";
export declare const createFlashcardSchema: z.ZodObject<{
    frontText: z.ZodString;
    backText: z.ZodString;
}, z.core.$strip>;
export declare const updateFlashcardSchema: z.ZodObject<{
    frontText: z.ZodOptional<z.ZodString>;
    backText: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
//# sourceMappingURL=flashcards.d.ts.map