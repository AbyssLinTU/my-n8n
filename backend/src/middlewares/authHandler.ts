import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/ApiError';

export interface JwtPayload {
  id: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError(
      'Access token is missing or invalid',
      'authHandler',
      ['Missing Authorization header or Bearer scheme.'],
      'Provide header Authorization: Bearer <access_token>'
    );
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.ACCESS_TOKEN || process.env.JWT_SECRET || 'access_secret';

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      throw new UnauthorizedError(
        'Access token has expired',
        'authHandler',
        ['The provided JWT token has passed its expiration time.'],
        'Use the /api/auth/refresh endpoint to obtain a new access token.'
      );
    }
    throw new UnauthorizedError(
      'Invalid access token',
      'authHandler',
      ['Token signature or payload structure is invalid.'],
      'Re-authenticate or refresh your token.'
    );
  }
};
