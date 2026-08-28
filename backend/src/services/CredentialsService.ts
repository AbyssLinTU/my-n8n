import type { Credential, Prisma } from '@prisma/client';
import { prisma } from '../prisma.js';
import { NotFoundError } from '../errors/ApiError.js';
import type { z } from 'zod';
import type { credentialCreateSchema, credentialUpdateSchema } from '../validators.js';
import redisClient from '../utils/redis.js';

type CredentialCreateInput = z.infer<typeof credentialCreateSchema>;
type CredentialUpdateInput = z.infer<typeof credentialUpdateSchema>;

const credentialNotFound = (id: string) => new NotFoundError(
  `Credential with ID '${id}' not found`,
  'CredentialsService',
  ['The credential does not exist or does not belong to the current user.'],
  'Use a credential from the current workspace.'
);

const toPublicCredential = (credential: Credential) => {
  const content = credential.content as Record<string, unknown>;
  return {
    ...credential,
    // Never return the provider secret to the browser after it has been saved.
    content: {
      type: typeof content.type === 'string' ? content.type : 'generic',
      provider: typeof content.provider === 'string' ? content.provider : 'Credential',
    },
  };
};

const CredentialsService = {
  async getAllCredentials(userId: string) {
    const cached = await redisClient.get(`credentials:${userId}`);
    if (cached) return JSON.parse(cached);

    const credentials = await prisma.credential.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
    const result = credentials.map(toPublicCredential);
    await redisClient.set(`credentials:${userId}`, JSON.stringify(result), { EX: 15 * 60 });
    return result;
  },

  async getCredentialsByUserId(requesterId: string, userId: string) {
    if (requesterId !== userId) return [];
    return this.getAllCredentials(requesterId);
  },

  async getCredentialById(userId: string, id: string) {
    const cached = await redisClient.get(`credential:${id}`);
    if (cached) return JSON.parse(cached);

    const credential = await prisma.credential.findFirst({ where: { id, userId } });
    if (!credential) throw credentialNotFound(id);

    const result = toPublicCredential(credential);
    await redisClient.set(`credential:${id}`, JSON.stringify(result), { EX: 15 * 60 });
    return result;
  },

  async createCredential(userId: string, data: CredentialCreateInput) {
    const credential = await prisma.credential.create({
      data: {
        userId,
        name: data.name,
        content: data.content as Prisma.InputJsonValue,
      },
    });

    await redisClient.del(`credentials:${userId}`);
    return toPublicCredential(credential);
  },

  async updateCredential(userId: string, id: string, data: CredentialUpdateInput) {
    await this.getCredentialById(userId, id);
    const credential = await prisma.credential.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.content !== undefined ? { content: data.content as Prisma.InputJsonValue } : {}),
      },
    });

    await redisClient.del(`credential:${id}`);
    await redisClient.del(`credentials:${userId}`);
    return toPublicCredential(credential);
  },

  async deleteCredential(userId: string, id: string) {
    await this.getCredentialById(userId, id);
    const credential = await prisma.credential.delete({ where: { id } });

    await redisClient.del(`credential:${id}`);
    await redisClient.del(`credentials:${userId}`);
    return toPublicCredential(credential);
  },
};

export default CredentialsService;
