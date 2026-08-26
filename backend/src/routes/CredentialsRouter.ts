import { Router } from 'express';
import { CredentialsController } from '../controllers/index.js';
import { asyncHandler, authHandler } from '../middlewares/index.js';
import { credentialCreateSchema, credentialUpdateSchema, resourceIdSchema } from '../validators.js';


const CredentialsRouter = Router();
CredentialsRouter.use(authHandler);

CredentialsRouter.get('/credentials', asyncHandler(async (req, res) => {
    const data = await CredentialsController.getAllCredentials(req.user!.id);
    res.status(200).json({ data });
}));

CredentialsRouter.get('/credentials/user/:userId', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.userId);
    const data = await CredentialsController.getCredentialsByUserId(req.user!.id, req.params.userId);
    res.status(200).json({ data });
}));

CredentialsRouter.get('/credentials/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await CredentialsController.getCredentialById(req.user!.id, req.params.id);
    res.status(200).json({ data });
}));

CredentialsRouter.put('/credentials/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await CredentialsController.updateCredential(req.user!.id, req.params.id, credentialUpdateSchema.parse(req.body));
    res.status(200).json({ data });
}));

CredentialsRouter.post('/credentials', asyncHandler(async (req, res) => {
    const data = await CredentialsController.createCredential(req.user!.id, credentialCreateSchema.parse(req.body));
    res.status(201).json({ data });
}));

CredentialsRouter.delete('/credentials/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await CredentialsController.deleteCredential(req.user!.id, req.params.id);
    res.status(200).json({ data });
}));

export default CredentialsRouter;
