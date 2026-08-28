import type { Prisma } from '@prisma/client';
import { prisma } from '../prisma.js';
import { NotFoundError } from '../errors/ApiError.js';
import type { z } from 'zod';
import type { workflowCreateSchema, workflowUpdateSchema } from '../validators.js';
import redisClient from '../utils/redis.js';

type WorkflowCreateInput = z.infer<typeof workflowCreateSchema>;
type WorkflowUpdateInput = z.infer<typeof workflowUpdateSchema>;

const workflowNotFound = (id: string) => new NotFoundError(
  `Workflow with ID '${id}' not found`,
  'WorkflowService',
  ['The workflow does not exist or does not belong to the current user.'],
  'Use a workflow from the current workspace.'
);

const WorkflowService = {
  async getAllWorkflows(userId: string) {
    return this.getWorkflowsByUserId(userId, userId);
  },

  async getWorkflowsByUserId(requesterId: string, userId: string) {
    if (requesterId !== userId) {
      return [];
    }
    const workflowFromRedis = await redisClient.get(`workflows:${userId}`);
    if (workflowFromRedis) return JSON.parse(workflowFromRedis);

    const workflows = await prisma.workflow.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
    await redisClient.set(`workflows:${userId}`, JSON.stringify(workflows), { EX: 15 * 60 });
    return workflows;
  },

  async getWorkflowById(userId: string, id: string) {
    const workflowFromRedis = await redisClient.get(`workflow:${id}`);
    if (workflowFromRedis) return JSON.parse(workflowFromRedis);

    const workflow = await prisma.workflow.findFirst({ where: { id, userId } });
    if (!workflow) throw workflowNotFound(id);

    await redisClient.set(`workflow:${id}`, JSON.stringify(workflow), { EX: 15 * 60 });
    return workflow;
  },

  async createWorkflow(userId: string, data: WorkflowCreateInput) {
    const workflow = await prisma.workflow.create({
      data: {
        userId,
        title: data.title,
        content: data.content as Prisma.InputJsonValue,
      },
    });

    // Invalidate workflows list cache for user
    await redisClient.del(`workflows:${userId}`);

    return workflow;
  },

  async updateWorkflow(userId: string, id: string, data: WorkflowUpdateInput) {
    await this.getWorkflowById(userId, id);
    const updatedWorkflow = await prisma.workflow.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.content !== undefined ? { content: data.content as Prisma.InputJsonValue } : {}),
      },
    });

    // Invalidate single workflow cache & user workflows list cache
    await redisClient.del(`workflow:${id}`);
    await redisClient.del(`workflows:${userId}`);

    return updatedWorkflow;
  },

  async deleteWorkflow(userId: string, id: string) {
    await this.getWorkflowById(userId, id);
    const deletedWorkflow = await prisma.workflow.delete({ where: { id } });

    // Invalidate single workflow cache & user workflows list cache
    await redisClient.del(`workflow:${id}`);
    await redisClient.del(`workflows:${userId}`);

    return deletedWorkflow;
  },
};

export default WorkflowService;
