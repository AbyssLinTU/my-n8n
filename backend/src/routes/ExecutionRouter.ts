import { Router } from 'express';
import { ExecutionController } from '../controllers/index.js';
import { asyncHandler, authHandler } from '../middlewares/index.js';
import { executionCreateSchema, executionUpdateSchema, resourceIdSchema } from '../validators.js';


const ExecutionRouter = Router();
ExecutionRouter.use(authHandler);

ExecutionRouter.get('/executions', asyncHandler(async (req, res) => {
    const data = await ExecutionController.getAllExecutions(req.user!.id);
    res.status(200).json({ data });
}));

ExecutionRouter.get('/executions/user/:userId', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.userId);
    const data = await ExecutionController.getExecutionsByUserId(req.user!.id, req.params.userId);
    res.status(200).json({ data });
}));

ExecutionRouter.get('/executions/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await ExecutionController.getExecutionById(req.user!.id, req.params.id);
    res.status(200).json({ data });
}));

ExecutionRouter.put('/executions/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await ExecutionController.updateExecution(req.user!.id, req.params.id, executionUpdateSchema.parse(req.body));
    res.status(200).json({ data });
}));

ExecutionRouter.post('/executions', asyncHandler(async (req, res) => {
    const data = await ExecutionController.createExecution(req.user!.id, executionCreateSchema.parse(req.body));
    res.status(201).json({ data });
}));

ExecutionRouter.delete('/executions/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await ExecutionController.deleteExecution(req.user!.id, req.params.id);
    res.status(200).json({ data });
}));

export default ExecutionRouter;
