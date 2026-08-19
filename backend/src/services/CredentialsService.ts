import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { NotFoundError } from '@/errors/ApiError';

const CredentialsService = {
    async getAllCredentials() {
        const data = await prisma.credential.findMany();
        return data;
    },

    async getCredentialsByUserId(userId: string) {
        const userExists = await prisma.user.findUnique({ where: { id: userId } });
        if (!userExists) {
            throw new NotFoundError(
                `User with ID '${userId}' not found`,
                'CredentialsService.getCredentialsByUserId',
                ['The specified user ID does not exist in the database.'],
                'Ensure a valid user ID is provided.'
            );
        }
        return await prisma.credential.findMany({ where: { userId } });
    },

    async getCredentialById(id: string) {
        const data = await prisma.credential.findUnique({ where: { id } });
        return data;
    },

    async createCredential(data: Prisma.CredentialCreateInput | Prisma.CredentialUncheckedCreateInput) {
        const userId = (data as any).userId || (data as any).user?.connect?.id;
        if (userId) {
            const userExists = await prisma.user.findUnique({ where: { id: userId } });
            if (!userExists) {
                throw new NotFoundError(
                    `User with ID '${userId}' not found`,
                    'CredentialsService.createCredential',
                    ['Cannot create credential for a non-existent user.'],
                    'Ensure the specified user exists before creating a credential.'
                );
            }
        }
        const result = await prisma.credential.create({ data: data as any });
        return result;
    },

    async updateCredential(id: string, data: Prisma.CredentialUpdateInput) {
        const result = await prisma.credential.update({
            where: { id },
            data,
        });
        return result;
    },

    async deleteCredential(id: string) {
        const result = await prisma.credential.delete({ where: { id } });
        return result;
    },
};

export default CredentialsService;
 