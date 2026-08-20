import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken';
import { BadRequestError, UnauthorizedError, NotFoundError } from '../errors/ApiError';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

const AuthService = {
  async register(email: string, password: string, name?: string) {
    if (!email || !password) {
      throw new BadRequestError(
        'Email and password are required',
        'AuthService.register',
        ['Missing email or password field in payload.'],
        'Provide both email and password in the request body.'
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new BadRequestError(
        'User with this email already exists',
        'AuthService.register',
        ['An account with this email address is already registered.'],
        'Log in instead or use a different email address.'
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
        role: 'USER',
      },
    });

    const accessToken = generateAccessToken({ id: newUser.id, email: newUser.email, role: newUser.role });
    const refreshToken = generateRefreshToken({ id: newUser.id, email: newUser.email, role: newUser.role });

    await prisma.refreshToken.create({
      data: {
        userId: newUser.id,
        token: refreshToken,
      },
    });

    const { password: _, ...userWithoutPassword } = newUser;
    return { user: userWithoutPassword, accessToken, refreshToken };
  },

  async login(email: string, password: string) {
    if (!email || !password) {
      throw new BadRequestError(
        'Email and password are required',
        'AuthService.login',
        ['Missing email or password in login request.'],
        'Provide valid email and password parameters.'
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedError(
        'Invalid email or password',
        'AuthService.login',
        ['User does not exist with the given email.'],
        'Check credentials or register a new account.'
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedError(
        'Invalid email or password',
        'AuthService.login',
        ['Incorrect password provided.'],
        'Verify your password and try again.'
      );
    }

    const accessToken = generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const refreshToken = generateRefreshToken({ id: user.id, email: user.email, role: user.role });

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
      },
    });

    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, accessToken, refreshToken };
  },

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedError(
        'Refresh token required',
        'AuthService.refresh',
        ['No refresh token provided in cookies or request body.'],
        'Include a valid refresh token cookie or JSON payload.'
      );
    }

    let payload: any;
    try {
      const secret = process.env.REFRESH_TOKEN || process.env.JWT_REFRESH_SECRET || 'refresh_secret';
      payload = jwt.verify(refreshToken, secret);
    } catch (_err) {
      throw new UnauthorizedError(
        'Invalid or expired refresh token',
        'AuthService.refresh',
        ['Refresh token expired or signature failed.'],
        'Log in again to issue a new token pair.'
      );
    }

    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!tokenRecord) {
      throw new UnauthorizedError(
        'Refresh token not found or revoked',
        'AuthService.refresh',
        ['The refresh token was revoked or deleted from database.'],
        'Please authenticate again.'
      );
    }

    // Token rotation: delete old refresh token
    await prisma.refreshToken.delete({
      where: { id: tokenRecord.id },
    });

    // Issue new pair
    const newAccessToken = generateAccessToken({
      id: tokenRecord.user.id,
      email: tokenRecord.user.email,
      role: tokenRecord.user.role,
    });
    const newRefreshToken = generateRefreshToken({
      id: tokenRecord.user.id,
      email: tokenRecord.user.email,
      role: tokenRecord.user.role,
    });

    await prisma.refreshToken.create({
      data: {
        userId: tokenRecord.user.id,
        token: newRefreshToken,
      },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  },

  async logout(refreshToken?: string) {
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }
    return { message: 'Logged out successfully' };
  },

  async getCurrentUser(userId: string) {
    if (!userId) {
      throw new UnauthorizedError(
        'User ID not found in session',
        'AuthService.getCurrentUser',
        ['Authentication payload missing user ID.'],
        'Please authenticate with a valid access token.'
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError(
        'User not found',
        'AuthService.getCurrentUser',
        ['User record associated with this token no longer exists.'],
        'Please register or login again.'
      );
    }

    return user;
  },
};

export default AuthService;
