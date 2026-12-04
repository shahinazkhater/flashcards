import type { RequestHandler } from "express";
import { ZodType } from "zod";
export declare function validateBody(schema: ZodType): RequestHandler;
export declare function validateParams(schema: ZodType): RequestHandler;
//# sourceMappingURL=validate.d.ts.map