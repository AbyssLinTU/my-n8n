import jwt from 'jsonwebtoken';

export interface TokenPayload {
  id: string;
  email?: string;
  role?: string;
}

export const generateAccessToken = (payload: TokenPayload): string => {
  const secret = process.env.ACCESS_TOKEN || process.env.JWT_SECRET || 'access_secret';
  return jwt.sign(payload, secret, { expiresIn: '15m' });
};

export const generateRefreshToken = (payload: TokenPayload): string => {
  const secret = process.env.REFRESH_TOKEN || process.env.JWT_REFRESH_SECRET || 'refresh_secret';
  return jwt.sign(payload, secret, { expiresIn: '7d' });
};

export const generateTokens = (payload: TokenPayload) => {
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  return { accessToken, refreshToken };
};
