import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { NotFoundError } from '@/errors/ApiError';

const ExecutionService = {
    async getAllExecutions() {
        const data = await prisma.execution.findMany();
        return data;
    },

    async getExecutionsByUserId(userId: string) {
        const userExists = await prisma.user.findUnique({ where: { id: userId } });
        if (!userExists) {
            throw new NotFoundError(
                `User with ID '${userId}' not found`,
                'ExecutionService.getExecutionsByUserId',
                ['The specified user ID does not exist in the database.'],
                'Ensure a valid user ID is provided.'
            );
        }
        return await prisma.execution.findMany({ where: { userId } });
    },

    async getExecutionById(id: string) {
        const data = await prisma.execution.findUnique({ where: { id } });
        return data;
    },

    async createExecution(data: Prisma.ExecutionCreateInput | Prisma.ExecutionUncheckedCreateInput) {
        const userId = (data as any).userId || (data as any).user?.connect?.id;
        if (userId) {
            const userExists = await prisma.user.findUnique({ where: { id: userId } });
            if (!userExists) {
                throw new NotFoundError(
                    `User with ID '${userId}' not found`,
                    'ExecutionService.createExecution',
                    ['Cannot create execution for a non-existent user.'],
                    'Ensure the specified user exists before creating an execution.'
                );
            }
        }
        const result = await prisma.execution.create({ data: data as any });
        return result;
    },

    async updateExecution(id: string, data: Prisma.ExecutionUpdateInput) {
        const result = await prisma.execution.update({
            where: { id },
            data,
        });
        return result;
    },

    async deleteExecution(id: string) {
        const result = await prisma.execution.delete({ where: { id } });
        return result;
    },
};

export default ExecutionService;

