import type { Prisma } from '@prisma/client';
import { prisma } from '../prisma.js';
import { NotFoundError } from '../errors/ApiError.js';
import type { z } from 'zod';
import type { workflowCreateSchema, workflowUpdateSchema } from '../validators.js';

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
    return prisma.workflow.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async getWorkflowsByUserId(requesterId: string, userId: string) {
    if (requesterId !== userId) {
      return [];
    }
    return this.getAllWorkflows(requesterId);
  },

  async getWorkflowById(userId: string, id: string) {
    const workflow = await prisma.workflow.findFirst({ where: { id, userId } });
    if (!workflow) throw workflowNotFound(id);
    return workflow;
  },

  async createWorkflow(userId: string, data: WorkflowCreateInput) {
    return prisma.workflow.create({
      data: {
        userId,
        title: data.title,
        content: data.content as Prisma.InputJsonValue,
      },
    });
  },

  async updateWorkflow(userId: string, id: string, data: WorkflowUpdateInput) {
    await this.getWorkflowById(userId, id);
    return prisma.workflow.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.content !== undefined ? { content: data.content as Prisma.InputJsonValue } : {}),
      },
    });
  },

  async deleteWorkflow(userId: string, id: string) {
    await this.getWorkflowById(userId, id);
    return prisma.workflow.delete({ where: { id } });
  },
};

export default WorkflowService;
