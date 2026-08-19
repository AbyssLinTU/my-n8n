import CredentialsController from "@/controllers/CredentialsController";
import { Router } from "express";
import { asyncHandler } from "@/middlewares/asyncHandler";
import { NotFoundError } from "@/errors/ApiError";

const CredentialsRouter = Router();

CredentialsRouter.get('/credentials', asyncHandler(async (req, res) => {
    const userId = req.query.userId as string | undefined;
    if (userId) {
        const data = await CredentialsController.getCredentialsByUserId(userId);
        res.status(200).json({ data });
        return;
    }
    const data = await CredentialsController.getAllCredentials();
    res.status(200).json({ data });
}));

CredentialsRouter.get('/credentials/user/:userId', asyncHandler(async (req, res) => {
    const data = await CredentialsController.getCredentialsByUserId(req.params.userId);
    res.status(200).json({ data });
}));

CredentialsRouter.get('/credentials/:id', asyncHandler(async (req, res) => {
    const data = await CredentialsController.getCredentialById(req.params.id);
    if (!data) {
        throw new NotFoundError(
            `Credential with ID '${req.params.id}' not found`,
            'CredentialsRouter.GET /credentials/:id',
            ['The requested credential ID does not exist in the database.'],
            'Ensure the credential ID parameter is correct.'
        );
    }
    res.status(200).json({ data });
}));

CredentialsRouter.put('/credentials/:id', asyncHandler(async (req, res) => {
    const data = await CredentialsController.updateCredential(req.params.id, req.body);
    res.status(200).json({ data });
}));

CredentialsRouter.post('/credentials', asyncHandler(async (req, res) => {
    const data = await CredentialsController.createCredential(req.body);
    res.status(200).json({ data });
}));

CredentialsRouter.delete('/credentials/:id', asyncHandler(async (req, res) => {
    const data = await CredentialsController.deleteCredential(req.params.id);
    res.status(200).json({ data });
}));

export default CredentialsRouter;
