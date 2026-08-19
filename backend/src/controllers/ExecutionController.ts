import ExecutionService from "@/services/ExecutionService";
import { Prisma } from "@prisma/client";

const ExecutionController = {
    async getAllExecutions() {
        const data = await ExecutionService.getAllExecutions();
        return data;
    },
    async getExecutionsByUserId(userId: string) {
        const data = await ExecutionService.getExecutionsByUserId(userId);
        return data;
    },
    async getExecutionById(id: string) {
        const data = await ExecutionService.getExecutionById(id);
        return data;
    },
    async createExecution(data: Prisma.ExecutionCreateInput) {
        const result = await ExecutionService.createExecution(data);
        return result;
    },
    async updateExecution(id: string, data: Prisma.ExecutionUpdateInput) {
        const result = await ExecutionService.updateExecution(id, data);
        return result;
    },
    async deleteExecution(id: string) {
        const result = await ExecutionService.deleteExecution(id);
        return result;
    }
}

export default ExecutionController;
