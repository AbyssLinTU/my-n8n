import { prisma } from '../prisma.js';
import { NotFoundError } from '../errors/ApiError.js';
import type { z } from 'zod';
import type { executionCreateSchema, executionUpdateSchema } from '../validators.js';
import redisClient from '../utils/redis.js';

type ExecutionCreateInput = z.infer<typeof executionCreateSchema>;
type ExecutionUpdateInput = z.infer<typeof executionUpdateSchema>;

const executionNotFound = (id: string) => new NotFoundError(
  `Execution with ID '${id}' not found`,
  'ExecutionService',
  ['The execution does not exist or does not belong to the current user.'],
  'Use an execution from the current workspace.'
);

const ExecutionService = {
  async getAllExecutions(userId: string) {
    const cached = await redisClient.get(`executions:${userId}`);
    if (cached) return JSON.parse(cached);

    const executions = await prisma.execution.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    await redisClient.set(`executions:${userId}`, JSON.stringify(executions), { EX: 15 * 60 });
    return executions;
  },

  async getExecutionsByUserId(requesterId: string, userId: string) {
    if (requesterId !== userId) return [];
    return this.getAllExecutions(requesterId);
  },

  async getExecutionById(userId: string, id: string) {
    const cached = await redisClient.get(`execution:${id}`);
    if (cached) return JSON.parse(cached);

    const execution = await prisma.execution.findFirst({ where: { id, userId } });
    if (!execution) throw executionNotFound(id);

    await redisClient.set(`execution:${id}`, JSON.stringify(execution), { EX: 15 * 60 });
    return execution;
  },

  async createExecution(userId: string, data: ExecutionCreateInput) {
    const workflow = await prisma.workflow.findFirst({
      where: { id: data.workflowId, userId },
      select: { id: true },
    });
    if (!workflow) {
      throw new NotFoundError(
        `Workflow with ID '${data.workflowId}' not found`,
        'ExecutionService.createExecution',
        ['The workflow does not exist or does not belong to the current user.'],
        'Choose a workflow from the current workspace.'
      );
    }

    const execution = await prisma.execution.create({
      data: {
        userId,
        workflowId: workflow.id,
        status: 'QUEUED',
        usedByTime: new Date(),
      },
    });

    await redisClient.del(`executions:${userId}`);
    return execution;
  },

  async updateExecution(userId: string, id: string, data: ExecutionUpdateInput) {
    await this.getExecutionById(userId, id);
    const updated = await prisma.execution.update({
      where: { id },
      data,
    });

    await redisClient.del(`execution:${id}`);
    await redisClient.del(`executions:${userId}`);
    return updated;
  },

  async deleteExecution(userId: string, id: string) {
    await this.getExecutionById(userId, id);
    const deleted = await prisma.execution.delete({ where: { id } });

    await redisClient.del(`execution:${id}`);
    await redisClient.del(`executions:${userId}`);
    return deleted;
  },
};

export default ExecutionService;
