import WorkflowService from "@/services/WorkflowService";
import { Prisma } from "@prisma/client";

const WorkflowController = {
    async getAllWorkflows() {
        const data = await WorkflowService.getAllWorkflows();
        return data;
    },
    async getWorkflowsByUserId(userId: string) {
        const data = await WorkflowService.getWorkflowsByUserId(userId);
        return data;
    },
    async getWorkflowById(id: string) {
        const data = await WorkflowService.getWorkflowById(id);
        return data;
    },
    async createWorkflow(data: Prisma.WorkflowCreateInput) {
        const result = await WorkflowService.createWorkflow(data);
        return result;
    },
    async updateWorkflow(id: string, data: Prisma.WorkflowUpdateInput) {
        const result = await WorkflowService.updateWorkflow(id, data);
        return result;
    },
    async deleteWorkflow(id: string) {
        const result = await WorkflowService.deleteWorkflow(id);
        return result;
    }
}

export default WorkflowController;