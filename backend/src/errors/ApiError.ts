export interface ApiErrorOptions {
    statusCode?: number;
    origin?: string;
    potentialCauses?: string[];
    suggestion?: string;
    details?: unknown;
}

export class ApiError extends Error {
    public readonly statusCode: number;
    public readonly origin: string;
    public readonly potentialCauses: string[];
    public readonly suggestion: string;
    public readonly details?: unknown;
    public readonly timestamp: string;

    constructor(message: string, options: ApiErrorOptions = {}) {
        super(message);
        Object.setPrototypeOf(this, new.target.prototype);

        this.name = this.constructor.name;
        this.statusCode = options.statusCode ?? 500;
        this.origin = options.origin ?? 'Unknown';
        this.potentialCauses = options.potentialCauses ?? ['An unexpected server error occurred.'];
        this.suggestion = options.suggestion ?? 'Check server logs or contact administrator.';
        this.details = options.details;
        this.timestamp = new Date().toISOString();

        Error.captureStackTrace(this, this.constructor);
    }
}

export class NotFoundError extends ApiError {
    constructor(
        message: string = 'Resource not found',
        origin: string = 'Unknown',
        potentialCauses: string[] = ['The requested resource ID does not exist in the database.'],
        suggestion: string = 'Verify the ID parameter in your request.'
    ) {
        super(message, {
            statusCode: 404,
            origin,
            potentialCauses,
            suggestion,
        });
    }
}

export class BadRequestError extends ApiError {
    constructor(
        message: string = 'Bad request',
        origin: string = 'Unknown',
        potentialCauses: string[] = ['Invalid or missing request body parameters.'],
        suggestion: string = 'Check the request payload format and schema fields.'
    ) {
        super(message, {
            statusCode: 400,
            origin,
            potentialCauses,
            suggestion,
        });
    }
}

export class InternalServerError extends ApiError {
    constructor(
        message: string = 'Internal server error',
        origin: string = 'Unknown',
        potentialCauses: string[] = ['Unexpected exception or unhandled error.'],
        suggestion: string = 'Check server console logs for full stack trace.'
    ) {
        super(message, {
            statusCode: 500,
            origin,
            potentialCauses,
            suggestion,
        });
    }
}

export class DatabaseError extends ApiError {
    constructor(
        message: string = 'Database operation failed',
        origin: string = 'Database',
        potentialCauses: string[] = ['Database server unreachable', 'Constraint violation', 'Invalid schema query'],
        suggestion: string = 'Ensure PostgreSQL server is running and DATABASE_URL is correctly configured.'
    ) {
        super(message, {
            statusCode: 500,
            origin,
            potentialCauses,
            suggestion,
        });
    }
}

export class UnauthorizedError extends ApiError {
    constructor(
        message: string = 'Unauthorized',
        origin: string = 'Auth',
        potentialCauses: string[] = ['Missing or invalid access token.'],
        suggestion: string = 'Please log in or refresh your token to receive a valid access token.'
    ) {
        super(message, {
            statusCode: 401,
            origin,
            potentialCauses,
            suggestion,
        });
    }
}
