import { ExecutionService } from '../services/index.js';
import type { z } from 'zod';
import type { executionCreateSchema, executionUpdateSchema } from '../validators.js';

type ExecutionCreateInput = z.infer<typeof executionCreateSchema>;
type ExecutionUpdateInput = z.infer<typeof executionUpdateSchema>;

const ExecutionController = {
    async getAllExecutions(userId: string) {
        const data = await ExecutionService.getAllExecutions(userId);
        return data;
    },
    async getExecutionsByUserId(requesterId: string, userId: string) {
        const data = await ExecutionService.getExecutionsByUserId(requesterId, userId);
        return data;
    },
    async getExecutionById(userId: string, id: string) {
        const data = await ExecutionService.getExecutionById(userId, id);
        return data;
    },
    async createExecution(userId: string, data: ExecutionCreateInput) {
        const result = await ExecutionService.createExecution(userId, data);
        return result;
    },
    async updateExecution(userId: string, id: string, data: ExecutionUpdateInput) {
        const result = await ExecutionService.updateExecution(userId, id, data);
        return result;
    },
    async deleteExecution(userId: string, id: string) {
        const result = await ExecutionService.deleteExecution(userId, id);
        return result;
    }
}

export default ExecutionController;
