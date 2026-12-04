import { ZodError } from "zod";
import { ApplicationError } from "../lib/errors.js";
export const errorHandler = (error, req, res, next) => {
    if (error instanceof ApplicationError) {
        return res.status(error.statusCode).json({
            error: error.message,
        });
    }
    if (error instanceof ZodError) {
        return res.status(422).json({
            error: "Validation failed",
            details: error.flatten(),
        });
    }
    console.error(error);
    return res.status(500).json({
        error: "Internal server error",
    });
};
//# sourceMappingURL=errorHandler.js.map