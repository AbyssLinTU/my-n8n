import { Router } from 'express';
import { AuthController } from '../controllers/index.js';
import { asyncHandler, authHandler } from '../middlewares/index.js';


const AuthRouter = Router();

AuthRouter.post('/auth/register', asyncHandler(AuthController.register));
AuthRouter.post('/auth/login', asyncHandler(AuthController.login));
AuthRouter.post('/auth/refresh', asyncHandler(AuthController.refresh));
AuthRouter.post('/auth/logout', asyncHandler(AuthController.logout));
AuthRouter.get('/auth/me', authHandler, asyncHandler(AuthController.me));
AuthRouter.get('/auth/google/url', asyncHandler(AuthController.googleAuthUrl));
AuthRouter.get('/auth/google/callback', asyncHandler(AuthController.googleAuthCallback));

export default AuthRouter;
