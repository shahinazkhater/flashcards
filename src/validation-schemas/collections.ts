import {z} from "zod";

export const createCollectionsSchema = z.object({
      title: z.string().trim().min(1).max(100),
})


export const updateCollectionSchema = z.object({
  title: z.string().trim().min(1).max(100),
});

// // TS-only interface: NO runtime protection!
// interface CreateUser { email: string; age: number }
// // Client sends { email: 123 } -> crashes later at runtime!

// import { z } from "zod";

// // Zod schema: validates at runtime + gives TS type
// const createUserSchema = z.object({
//   email: z.string().email(),
//   age: z.number().int().min(18),
// });
// // Rejects { email: 123 } immediately with clear error!