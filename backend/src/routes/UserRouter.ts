import UserController from "@/controllers/UserController";
import { Router } from "express";
import { asyncHandler } from "@/middlewares/asyncHandler";
import { NotFoundError } from "@/errors/ApiError";

const UserRouter = Router();

UserRouter.get('/users', asyncHandler(async (req, res) => {
    const data = await UserController.getAllUsers();
    res.status(200).json({ data });
}));

UserRouter.get('/users/:id', asyncHandler(async (req, res) => {
    const data = await UserController.getUserById(req.params.id);
    if (!data) {
        throw new NotFoundError(
            `User with ID '${req.params.id}' not found`,
            'UserRouter.GET /users/:id',
            ['The requested user ID does not exist in the database.'],
            'Ensure the user ID parameter is correct.'
        );
    }
    res.status(200).json({ data });
}));

UserRouter.put('/users/:id', asyncHandler(async (req, res) => {
    const data = await UserController.updateUser(req.params.id, req.body);
    res.status(200).json({ data });
}));

UserRouter.post('/users', asyncHandler(async (req, res) => {
    const data = await UserController.createUser(req.body);
    res.status(200).json({ data });
}));

UserRouter.delete('/users/:id', asyncHandler(async (req, res) => {
    const data = await UserController.deleteUser(req.params.id);
    res.status(200).json({ data });
}));

export default UserRouter;

