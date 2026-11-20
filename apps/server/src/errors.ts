// src/errors.ts

/**
 * Base class for all errors that should be translated into an HTTP response.
 */
export class AppError extends Error {
    constructor(
        public statusCode: number,
        public code: string,    // machine-readable, e.g. 'CATEGORY_NOT_FOUND'
        public detail: string,  // human-readable message
        public meta?: Record<string, unknown>, // optional extra context (field errors, ids, etc.)
    ) {
        super(detail) // Error.message gets the readable text
        this.name = new.target.name // 'NotFoundError', 'ConflictError', etc.
        Object.setPrototypeOf(this, new.target.prototype) // keep instanceof working when targeting ES5
        Error.captureStackTrace?.(this, new.target)
    }

    /** Shape sent to API clients. */
    toJSON() {
        return {
            error: {
                code: this.code,
                message: this.detail,
                ...(this.meta ? { meta: this.meta } : {}),
            },
        }
    }
}

/** Type guard usable in catch blocks and error middleware. */
export function isAppError(err: unknown): err is AppError {
    return err instanceof AppError
}

// ---------- 4xx: client errors ----------

export class BadRequestError extends AppError {
    constructor(code = 'BAD_REQUEST', detail = 'Bad request', meta?: Record<string, unknown>) {
        super(400, code, detail, meta)
    }
}

export class UnauthorizedError extends AppError {
    constructor(code = 'UNAUTHORIZED', detail = 'Authentication required') {
        super(401, code, detail)
    }
}

export class ForbiddenError extends AppError {
    constructor(code = 'FORBIDDEN', detail = 'You do not have permission to perform this action') {
        super(403, code, detail)
    }
}

export class NotFoundError extends AppError {
    constructor(code = 'NOT_FOUND', detail = 'Resource not found') {
        super(404, code, detail)
    }
}

export class MethodNotAllowedError extends AppError {
    constructor(code = 'METHOD_NOT_ALLOWED', detail = 'Method not allowed') {
        super(405, code, detail)
    }
}

export class ConflictError extends AppError {
    constructor(code = 'CONFLICT', detail = 'Resource already exists') {
        super(409, code, detail)
    }
}

export class GoneError extends AppError {
    constructor(code = 'GONE', detail = 'Resource is no longer available') {
        super(410, code, detail)
    }
}

export class UnprocessableEntityError extends AppError {
    constructor(code = 'UNPROCESSABLE_ENTITY', detail = 'Request could not be processed', meta?: Record<string, unknown>) {
        super(422, code, detail, meta)
    }
}

export class TooManyRequestsError extends AppError {
  constructor(code = 'TOO_MANY_REQUESTS', detail = 'Too many requests', meta?: Record<string, unknown>) {
    super(429, code, detail, meta)
  }
}

// ---------- 5xx: server errors ----------

export class InternalServerError extends AppError {
    constructor(code = 'INTERNAL_SERVER_ERROR', detail = 'Something went wrong') {
        super(500, code, detail)
    }
}

export class ValidationError extends UnprocessableEntityError {
    constructor(
        fields: Record<string, string | string[]>, // e.g. { email: 'Invalid email' }
        code = 'VALIDATION_FAILED',
        detail = 'One or more fields are invalid',
    ) {
        super(code, detail, { fields })
    }
}

