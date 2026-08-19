import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { NotFoundError } from '@/errors/ApiError';

const WorkflowService = {
    async getAllWorkflows() {
        const data = await prisma.workflow.findMany();
        return data;
    },

    async getWorkflowsByUserId(userId: string) {
        const userExists = await prisma.user.findUnique({ where: { id: userId } });
        if (!userExists) {
            throw new NotFoundError(
                `User with ID '${userId}' not found`,
                'WorkflowService.getWorkflowsByUserId',
                ['The specified user ID does not exist in the database.'],
                'Ensure a valid user ID is provided.'
            );
        }
        return await prisma.workflow.findMany({ where: { userId } });
    },

    async getWorkflowById(id: string) {
        const data = await prisma.workflow.findUnique({ where: { id } });
        return data;
    },

    async createWorkflow(data: Prisma.WorkflowCreateInput | Prisma.WorkflowUncheckedCreateInput) {
        const userId = (data as any).userId || (data as any).user?.connect?.id;
        if (userId) {
            const userExists = await prisma.user.findUnique({ where: { id: userId } });
            if (!userExists) {
                throw new NotFoundError(
                    `User with ID '${userId}' not found`,
                    'WorkflowService.createWorkflow',
                    ['Cannot create workflow for a non-existent user.'],
                    'Ensure the specified user exists before creating a workflow.'
                );
            }
        }
        const result = await prisma.workflow.create({ data: data as any });
        return result;
    },

    async updateWorkflow(id: string, data: Prisma.WorkflowUpdateInput) {
        const result = await prisma.workflow.update({
            where: { id },
            data,
        });
        return result;
    },

    async deleteWorkflow(id: string) {
        const result = await prisma.workflow.delete({ where: { id } });
        return result;
    },
};

export default WorkflowService;