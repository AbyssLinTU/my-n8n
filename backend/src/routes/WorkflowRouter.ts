import WorkflowController from "@/controllers/WorkflowController";
import { Router } from "express";
import { asyncHandler } from "@/middlewares/asyncHandler";
import { NotFoundError } from "@/errors/ApiError";

const WorkflowRouter = Router();

WorkflowRouter.get('/workflows', asyncHandler(async (req, res) => {
    const userId = req.query.userId as string | undefined;
    if (userId) {
        const data = await WorkflowController.getWorkflowsByUserId(userId);
        res.status(200).json({ data });
        return;
    }
    const data = await WorkflowController.getAllWorkflows();
    res.status(200).json({ data });
}));

WorkflowRouter.get('/workflows/user/:userId', asyncHandler(async (req, res) => {
    const data = await WorkflowController.getWorkflowsByUserId(req.params.userId);
    res.status(200).json({ data });
}));

WorkflowRouter.get('/workflows/:id', asyncHandler(async (req, res) => {
    const data = await WorkflowController.getWorkflowById(req.params.id);
    if (!data) {
        throw new NotFoundError(
            `Workflow with ID '${req.params.id}' not found`,
            'WorkflowRouter.GET /workflows/:id',
            ['The requested workflow ID does not exist in the database.'],
            'Ensure the workflow ID parameter is correct.'
        );
    }
    res.status(200).json({ data });
}));

WorkflowRouter.put('/workflows/:id', asyncHandler(async (req, res) => {
    const data = await WorkflowController.updateWorkflow(req.params.id, req.body);
    res.status(200).json({ data });
}));

WorkflowRouter.post('/workflows', asyncHandler(async (req, res) => {
    const data = await WorkflowController.createWorkflow(req.body);
    res.status(200).json({ data });
}));

WorkflowRouter.delete('/workflows/:id', asyncHandler(async (req, res) => {
    const data = await WorkflowController.deleteWorkflow(req.params.id);
    res.status(200).json({ data });
}));

export default WorkflowRouter;