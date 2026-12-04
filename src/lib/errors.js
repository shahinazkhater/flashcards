export class ApplicationError extends Error {
    statusCode;
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}
export class UnauthorizedError extends ApplicationError {
    constructor(message = "Authentication required") {
        super(message, 401);
    }
}
export class ForbiddenError extends ApplicationError {
    constructor(message = "Forbidden") {
        super(message, 403);
    }
}
export class NotFoundError extends ApplicationError {
    constructor(message = "Not found") {
        super(message, 404);
    }
}
export class ConflictError extends ApplicationError {
    constructor(message = "Conflict") {
        super(message, 409);
    }
}
export { ConflictError as conflictError };
export class ValidationError extends ApplicationError {
    constructor(message = "Invalid request data") {
        super(message, 422);
    }
}
//# sourceMappingURL=errors.js.map