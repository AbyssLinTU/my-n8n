import { z } from 'zod';

const jsonValue = z.union([z.record(z.unknown()), z.array(z.unknown())]);

export const resourceIdSchema = z.string().min(1);

export const workflowCreateSchema = z.object({
  title: z.string().trim().min(1).max(160),
  content: jsonValue,
  userId: z.string().optional(),
});

export const workflowUpdateSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  content: jsonValue.optional(),
  userId: z.string().optional(),
});

export const credentialCreateSchema = z.object({
  name: z.string().trim().min(1).max(160),
  content: z.record(z.unknown()),
  userId: z.string().optional(),
});

export const credentialUpdateSchema = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  content: z.record(z.unknown()).optional(),
  userId: z.string().optional(),
});

export const executionCreateSchema = z.object({
  workflowId: z.string().min(1),
  status: z.string().optional(),
  usedByTime: z.union([z.string(), z.date()]).optional(),
  userId: z.string().optional(),
});

export const executionUpdateSchema = z.object({
  status: z.enum(['QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED']).optional(),
  userId: z.string().optional(),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).nullable().optional(),
});

