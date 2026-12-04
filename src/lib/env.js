import "dotenv/config";
import { z } from "zod";
const envSchema = z.object({
    DATABASE_URL: z.string().min(1),
    PORT: z.coerce
        .number()
        .int()
        .positive()
        .default(3000),
    JWT_SECRET: z.string().min(1),
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),
});
const result = envSchema.safeParse(process.env);
if (!result.success) {
    throw new Error(`Invalid environment variables: ${result.error.message}`);
}
export const env = result.data;
//# sourceMappingURL=env.js.map