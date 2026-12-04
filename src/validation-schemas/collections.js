import { z } from "zod";
export const createCollectionsSchema = z.object({
    title: z.string().trim().min(1).max(100),
});
export const updateCollectionSchema = z.object({
    title: z.string().trim().min(1).max(100),
});
//# sourceMappingURL=collections.js.map