import { Router } from 'express';
import { WorkflowController } from '../controllers/index.js';
import { asyncHandler, authHandler } from '../middlewares/index.js';
import { resourceIdSchema, workflowCreateSchema, workflowUpdateSchema } from '../validators.js';


const WorkflowRouter = Router();
WorkflowRouter.use(authHandler);

WorkflowRouter.get('/workflows', asyncHandler(async (req, res) => {
    const data = await WorkflowController.getAllWorkflows(req.user!.id);
    res.status(200).json({ data });
}));

WorkflowRouter.get('/workflows/user/:userId', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.userId);
    const data = await WorkflowController.getWorkflowsByUserId(req.user!.id, req.params.userId);
    res.status(200).json({ data });
}));

WorkflowRouter.get('/workflows/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await WorkflowController.getWorkflowById(req.user!.id, req.params.id);
    res.status(200).json({ data });
}));

WorkflowRouter.put('/workflows/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await WorkflowController.updateWorkflow(req.user!.id, req.params.id, workflowUpdateSchema.parse(req.body));
    res.status(200).json({ data });
}));

WorkflowRouter.post('/workflows', asyncHandler(async (req, res) => {
    const data = await WorkflowController.createWorkflow(req.user!.id, workflowCreateSchema.parse(req.body));
    res.status(201).json({ data });
}));

WorkflowRouter.delete('/workflows/:id', asyncHandler(async (req, res) => {
    resourceIdSchema.parse(req.params.id);
    const data = await WorkflowController.deleteWorkflow(req.user!.id, req.params.id);
    res.status(200).json({ data });
}));

export default WorkflowRouter;
