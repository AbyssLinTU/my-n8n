import { Request, Response, NextFunction } from 'express';
import { ApiError, BadRequestError, DatabaseError } from '../errors/ApiError.js';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
): void => {
    let apiError: ApiError;

    if (err instanceof ApiError) {
        apiError = err;
    } else if (err instanceof ZodError) {
        apiError = new BadRequestError(
            'Request validation failed',
            req.originalUrl,
            err.issues.map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`),
            'Correct the request body and try again.'
        );
    } else if (err instanceof Prisma.PrismaClientInitializationError) {
        apiError = new DatabaseError(
            'Unable to connect to database server',
            'Database (Prisma Initialization)',
            [
                'Database server (PostgreSQL) is not running on configured host/port.',
                'Invalid DATABASE_URL environment variable.',
                'Network connection issues.'
            ],
            'Ensure your PostgreSQL database is running and check .env DATABASE_URL.'
        );
    } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2025') {
            apiError = new ApiError('Record not found', {
                statusCode: 404,
                origin: `Database (Prisma P2025)`,
                potentialCauses: ['The record you are trying to operate on does not exist.'],
                suggestion: 'Verify the ID passed to the endpoint.',
                details: { prismaCode: err.code, meta: err.meta },
            });
        } else if (err.code === 'P2002') {
            apiError = new ApiError('Unique constraint violation', {
                statusCode: 400,
                origin: `Database (Prisma P2002)`,
                potentialCauses: ['A record with this unique field (e.g. email) already exists.'],
                suggestion: 'Use a unique value for the restricted field.',
                details: { prismaCode: err.code, meta: err.meta },
            });
        } else {
            apiError = new DatabaseError(
                `Database request error (${err.code})`,
                `Database (Prisma ${err.code})`,
                [err.message],
                'Check database schema constraints and input data format.',
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            );
        }
    } else {
        apiError = new ApiError(err.message || 'An unexpected error occurred', {
            statusCode: 500,
            origin: req.originalUrl || 'Unknown Route',
            potentialCauses: ['Unhandled exception in route handler or service.'],
            suggestion: 'Inspect application stack trace and server logs for details.',
        });
    }

    console.error(`❌ [${apiError.timestamp}] Error [${apiError.origin}]: ${apiError.message}`);
    if (process.env.NODE_ENV !== 'production' && err.stack) {
        console.error(err.stack);
    }

    res.status(apiError.statusCode).json({
        error: {
            name: apiError.name,
            statusCode: apiError.statusCode,
            message: apiError.message,
            origin: apiError.origin,
            potentialCauses: apiError.potentialCauses,
            suggestion: apiError.suggestion,
            timestamp: apiError.timestamp,
            ...(apiError.details ? { details: apiError.details } : {}),
        },
    });
};
