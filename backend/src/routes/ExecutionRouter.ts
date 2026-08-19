import ExecutionController from "@/controllers/ExecutionController";
import { Router } from "express";
import { asyncHandler } from "@/middlewares/asyncHandler";
import { NotFoundError } from "@/errors/ApiError";

const ExecutionRouter = Router();

ExecutionRouter.get('/executions', asyncHandler(async (req, res) => {
    const userId = req.query.userId as string | undefined;
    if (userId) {
        const data = await ExecutionController.getExecutionsByUserId(userId);
        res.status(200).json({ data });
        return;
    }
    const data = await ExecutionController.getAllExecutions();
    res.status(200).json({ data });
}));

ExecutionRouter.get('/executions/user/:userId', asyncHandler(async (req, res) => {
    const data = await ExecutionController.getExecutionsByUserId(req.params.userId);
    res.status(200).json({ data });
}));

ExecutionRouter.get('/executions/:id', asyncHandler(async (req, res) => {
    const data = await ExecutionController.getExecutionById(req.params.id);
    if (!data) {
        throw new NotFoundError(
            `Execution with ID '${req.params.id}' not found`,
            'ExecutionRouter.GET /executions/:id',
            ['The requested execution ID does not exist in the database.'],
            'Ensure the execution ID parameter is correct.'
        );
    }
    res.status(200).json({ data });
}));

ExecutionRouter.put('/executions/:id', asyncHandler(async (req, res) => {
    const data = await ExecutionController.updateExecution(req.params.id, req.body);
    res.status(200).json({ data });
}));

ExecutionRouter.post('/executions', asyncHandler(async (req, res) => {
    const data = await ExecutionController.createExecution(req.body);
    res.status(200).json({ data });
}));

ExecutionRouter.delete('/executions/:id', asyncHandler(async (req, res) => {
    const data = await ExecutionController.deleteExecution(req.params.id);
    res.status(200).json({ data });
}));

export default ExecutionRouter;
