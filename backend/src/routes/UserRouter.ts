import { Router } from 'express';
import { UserController } from '../controllers/index.js';
import { asyncHandler, authHandler } from '../middlewares/index.js';
import { resourceIdSchema, userUpdateSchema } from '../validators.js';


const UserRouter = Router();
UserRouter.use(authHandler);

UserRouter.get('/users', asyncHandler(async (req, res) => {
    const data = await UserController.getUserById(req.user!.id, req.user!.id);
    res.status(200).json({ data: [data] });
}));

UserRouter.get('/users/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await UserController.getUserById(req.user!.id, req.params.id);
    res.status(200).json({ data });
}));

UserRouter.put('/users/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await UserController.updateUser(req.user!.id, req.params.id, userUpdateSchema.parse(req.body));
    res.status(200).json({ data });
}));

UserRouter.delete('/users/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await UserController.deleteUser(req.user!.id, req.params.id);
    res.status(200).json({ data });
}));

export default UserRouter;
