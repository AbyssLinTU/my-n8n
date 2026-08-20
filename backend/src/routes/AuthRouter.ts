import { Router } from 'express';
import AuthController from '../controllers/AuthController';
import { asyncHandler } from '../middlewares/asyncHandler';
import { authHandler } from '../middlewares/authHandler';

const AuthRouter = Router();

AuthRouter.post('/auth/register', asyncHandler(AuthController.register));
AuthRouter.post('/auth/login', asyncHandler(AuthController.login));
AuthRouter.post('/auth/refresh', asyncHandler(AuthController.refresh));
AuthRouter.post('/auth/logout', asyncHandler(AuthController.logout));
AuthRouter.get('/auth/me', authHandler, asyncHandler(AuthController.me));

export default AuthRouter;