import { WorkflowService } from '../services/index.js';
import type { z } from 'zod';
import type { workflowCreateSchema, workflowUpdateSchema } from '../validators.js';

type WorkflowCreateInput = z.infer<typeof workflowCreateSchema>;
type WorkflowUpdateInput = z.infer<typeof workflowUpdateSchema>;

const WorkflowController = {
    async getAllWorkflows(userId: string) {
        const data = await WorkflowService.getAllWorkflows(userId);
        return data;
    },
    async getWorkflowsByUserId(requesterId: string, userId: string) {
        const data = await WorkflowService.getWorkflowsByUserId(requesterId, userId);
        return data;
    },
    async getWorkflowById(userId: string, id: string) {
        const data = await WorkflowService.getWorkflowById(userId, id);
        return data;
    },
    async createWorkflow(userId: string, data: WorkflowCreateInput) {
        const result = await WorkflowService.createWorkflow(userId, data);
        return result;
    },
    async updateWorkflow(userId: string, id: string, data: WorkflowUpdateInput) {
        const result = await WorkflowService.updateWorkflow(userId, id, data);
        return result;
    },
    async deleteWorkflow(userId: string, id: string) {
        const result = await WorkflowService.deleteWorkflow(userId, id);
        return result;
    }
}

export default WorkflowController;
