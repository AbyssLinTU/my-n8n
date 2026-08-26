import { Request, Response } from 'express';
import { AuthService } from '../services/index.js';

const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

const setSessionCookies = (res: Response, accessToken: string, refreshToken: string) => {
  res.cookie('accessToken', accessToken, {
    ...sessionCookieOptions,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    ...sessionCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const AuthController = {
  async register(req: Request, res: Response): Promise<void> {
    const { email, password, name } = req.body;
    const { user, accessToken, refreshToken } = await AuthService.register(email, password, name);

    setSessionCookies(res, accessToken, refreshToken);

    res.status(201).json({
      message: 'User registered successfully',
      data: {
        user,
        accessToken,
      },
    });
  },

  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await AuthService.login(email, password);

    setSessionCookies(res, accessToken, refreshToken);

    res.status(200).json({
      message: 'Logged in successfully',
      data: {
        user,
        accessToken,
      },
    });
  },

  async refresh(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies?.refreshToken;
    const { accessToken, refreshToken: newRefreshToken } = await AuthService.refresh(refreshToken);

    setSessionCookies(res, accessToken, newRefreshToken);

    res.status(200).json({
      message: 'Token refreshed successfully',
      data: {
        accessToken,
      },
    });
  },

  async logout(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies?.refreshToken;
    await AuthService.logout(refreshToken);

    res.clearCookie('accessToken', sessionCookieOptions);
    res.clearCookie('refreshToken', sessionCookieOptions);
    res.status(200).json({
      message: 'Logged out successfully',
    });
  },

  async me(req: Request, res: Response): Promise<void> {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const user = await AuthService.getCurrentUser(userId);
    res.status(200).json({
      data: user,
    });
  },

  async googleAuthUrl(req: Request, res: Response): Promise<void> {
    const uri = await AuthService.googleAuth();
    res.redirect(uri);
  },

  async googleAuthCallback(req: Request, res: Response): Promise<void> {
    const { code } = req.query;
    const { user, accessToken, refreshToken } = await AuthService.googleAuthCallback(code as string);

    setSessionCookies(res, accessToken, refreshToken);

    res.status(200).json({
      message: 'Logged in successfully',
      data: {
        user,
        accessToken,
      },
    });
  },
};

export default AuthController;
