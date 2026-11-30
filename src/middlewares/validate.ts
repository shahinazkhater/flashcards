
import type { RequestHandler } from "express";
import { treeifyError, ZodType } from "zod";

export function validateBody(schema: ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(422).json({
        error: "Invalid request body",
        details: treeifyError(result.error),
      });
    }

    req.body = result.data;

    next();
  };
}

export function validateParams(schema: ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return res.status(422).json({
        error: "Invalid route parameters",
        details: treeifyError(result.error),
      });
    }

    req.params = result.data as typeof req.params;

    next();
  };
}
